---
title: "Building a Real-Time Geospatial Supply and Demand Tracker with Redis ZSET"
description: "Counting supply and demand across thousands of H3 cells with one Redis sorted set per location, in Go."
date: "2025-11-16"
tags: ["Redis", "Go", "H3"]
# Hidden until the post's images are in static/writing/redis-zset-supply-demand-tracker/.
hidden: false
---
## Problem

Build a high-performance read/write system capable of monitoring count-based metrics across thousands of geospatial locations.

## Introduction

Real-time geospatial systems are difficult to build because they demand low-latency reads, high-throughput writes, and a consistent way to maintain state across large geographic areas. In my case, I needed to track different types of countable units—commonly referred to as supply and demand—across thousands of locations, with continuous updates occurring every second. Traditional relational databases were not designed to handle this level of write volume while maintaining strict latency requirements.

Redis, and in particular Redis Sorted Sets (ZSET), became the core foundation of the solution. In this blog, I will walk through how I implemented a real-time geospatial tracking system in Go using Redis ZSET, why the data model fits this use case, and some of the key lessons learned throughout the process.

My goal is to provide a practical guide for engineers who may be implementing something similar.

---

## The Setup and Assumptions

- There will be 4 major entities in the system as visualized in this diagram:

![[Pasted image 20251206143957.png|The four entities in the system]]

- We will be focusing on the application's implementation and how it interfaces with the three other components.
- The system is event-driven. A Go application consumes events from a message broker such as Kafka or RabbitMQ.
- Each event represents a change in the state of a unit. The event model resembles the following:

| Attribute | Type   | Description                                                                   |
| --------- | ------ | ----------------------------------------------------------------------------- |
| id        | uuid   | Unique identifier of the unit                                                 |
| type      | string | Logical category of the unit (e.g., vehicle, request, delivery-agent, etc.)   |
| longitude | float  | Geographic coordinate                                                         |
| latitude  | float  | Geographic coordinate                                                         |
| action    | string | Indicates whether the event adds or removes a unit (e.g., increase, decrease) |
|           |        |                                                                               |

**Sample event:**

```json
{
  "id": "0000000",
  "type": "supply",
  "longitude": "14.55855399312343",
  "latitude": "121.02289384835474",
  "action": "increase"
}
```

- In some implementations, an event may omit latitude and longitude entirely and instead reference a location identifier directly. For this blog, I will include coordinates to demonstrate how geographic grouping is performed.

---
## Glossary Context

**Real-time**

- A system that processes and updates information with minimal delay relative to when events occur.
- The threshold for what qualifies as “real-time” varies by use case. I will describe the specific performance requirements of this implementation in later sections.

**Countable Units (Supply and Demand)**

- A unit representing any entity contributing to a metric. In ride-hailing scenarios, this might be available drivers (supply) and customer requests (demand).
- A single unit of one type may satisfy multiple units of another type, depending on business rules.
- For the purpose of this system, the only requirement is the ability to answer a simple question: for a given location, how many units of each type are currently present?

---

## Tools Used

### Location Indexing

To aggregate real-time events by geographic area, I first needed a method to map coordinates to a consistent, indexable “location.” I chose Uber’s H3 system.
- H3 is a discrete global grid system that partitions the Earth into hexagonal cells.
- It provides a lightweight interface for converting latitude and longitude into an H3 index.
- Cell size can be tuned by selecting different H3 resolutions, allowing the system to operate at varying levels of geographic precision.

![[h3-resolutions.png|H3 hexagonal cells at different resolutions]]

### Database Layer

As described in the introduction, Redis served as the primary data store, with Redis Sorted Sets (ZSET) used to maintain the counts for each location.

- Redis is an in-memory key-value store optimized for high-throughput, low-latency operations, making it well-suited for real-time workloads.
- A ZSET stores unique members ordered by a numeric score.
- This ordering enables efficient increments, decrements, range queries, and filtered lookups—capabilities essential for tracking dynamic counts.

---

## Implementation Details

To simplify how we reason about the system, the application is divided into two conceptual layers: the application layer and the database layer. Each layer exposes a small set of interfaces that describe the behaviors required for real-time geospatial counting. By defining interfaces first, the system becomes easy to test, extend, and reason about independently of the underlying storage or transport mechanisms.

### Application Interfaces

The application layer is responsible for receiving events, converting coordinates to location identifiers, and delegating mutations to the database layer.

- **RegisterUnit(ctx, event)**  
    Accepts an incoming event, computes its location index, and forwards the update to the database layer.
- **GetReading(ctx, locationIndex)**  
    Retrieves the current counts for all tracked metric types within a given location.

These interfaces intentionally avoid prescribing where the data is stored or how increments are applied. The only concern at this layer is to validate inputs and normalize everything into a consistent format.

### Database Interfaces

The database layer handles all direct communication with Redis and abstracts how the data is stored, incremented, and retrieved.

- **RegisterUnit(ctx, locationIndex, metricType, action)**  
    Applies an increment or decrement for a given metric inside the appropriate Redis ZSET.
- **GetReading(ctx, locationIndex)**  
    Returns the current score of each metric stored under a location’s key.
- **PurgeReadings(ctx, locationIndex)**  
    Removes stale data or resets counters when required by the application.

This separation provides a clean contract: the application layer determines _what_ to update, while the database layer determines _how_ to perform the operation efficiently.

---

### Mapping Events to Location Keys

Each incoming event contains enough information for the application to determine which location it belongs to. The process looks like:

1. Extract latitude and longitude from the event.
2. Compute the H3 cell index using the configured resolution.
3. Use the resulting H3 index as the logical "location key".

A simplified example:

```go
func (s *Service) RegisterUnit(ctx context.Context, e Event) error {
    idx := h3.FromGeo(e.Latitude, e.Longitude, s.cfg.H3Resolution)
    return s.db.RegisterUnit(ctx, idx, e.Type, e.Action)
}
```

This keeps the application layer extremely simple: it transforms geographic data into an index and delegates all state management downstream.

---

### Redis Schema and Data Model

The system uses one Redis ZSET per location. Each ZSET stores multiple metric types (e.g., supply, demand) as its members, and the score associated with each member represents the current count.

For a given H3 cell:

```
Key:   geo:{h3_index}
Type:  ZSET
Members:
    metricType -> score
```

If the system tracks metrics like `supply`, `demand`, or any other domain-specific category, the ZSET structure stays the same.

This model works because:

- ZSET provides atomic `ZINCRBY`, which is ideal for high-volume increments and decrements.
- Members are lightweight strings representing metric types.
- The same location key can support arbitrary metrics without schema migration.

---

### Writing Counts: RegisterUnit Implementation

The database implementation of `RegisterUnit` converts an event action into a delta:

- `increase` -> `+1`
- `decrease` -> `-1`

Then it performs a single Redis command:

```
ZINCRBY geo:{locationIndex} {delta} {metricType}
```

A typical implementation:

```go
func (r *RedisDB) RegisterUnit(ctx context.Context, loc string, metric string, action string) error {
    delta := 1.0
    if action == "decrease" {
        delta = -1.0
    }

    return r.client.ZIncrBy(ctx, fmt.Sprintf("geo:%s", loc), delta, metric).Err()
}
```

This operation is atomic and extremely fast, which is critical when thousands of events arrive every second.

---

### Reading Counts: GetReading Implementation

Reading is straightforward. The database layer retrieves all metrics for a location:

```go
func (r *RedisDB) GetReading(ctx context.Context, loc string) (map[string]float64, error) {
    items, err := r.client.ZRangeWithScores(ctx, fmt.Sprintf("geo:%s", loc), 0, -1).Result()
    if err != nil {
        return nil, err
    }

    res := make(map[string]float64)
    for _, item := range items {
        res[item.Member.(string)] = item.Score
    }
    return res, nil
}
```

`ZRANGE` gives the full picture of a location’s metrics in a single lookup.

---

### Purging or Resetting Locations

Depending on system requirements, some locations may need to be reset, either for TTL reasons or because the domain requires periodic clearing of counters.

An example implementation:

```go
func (r *RedisDB) PurgeReadings(ctx context.Context, loc string) error {
    return r.client.Del(ctx, fmt.Sprintf("geo:%s", loc)).Err()
}
```

This is optional but useful if storage grows unbounded.

---

### End-to-End Flow Example

1. Event arrives:
    ```
    type=“supply”  
    action=“increase”  
    lat=14.55, lng=121.02
    ```
2. Application layer computes H3 index.
3. Application calls `RegisterUnit` on the DB layer.
4. DB executes `ZINCRBY`.
5. A subsequent `GetReading` returns the updated counts.

This ensures the entire pipeline is predictable, low-latency, and easy to reason about.
