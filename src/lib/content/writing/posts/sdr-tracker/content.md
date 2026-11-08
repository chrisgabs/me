---

title: "Using Redis Sorted Sets for Real-Time Geospatial Metrics"

description: "A practical pattern for tracking active entities by location with Redis ZSETs."

date: "2025-11-16"

---

## Introduction

Redis Sorted Sets are a simple but powerful tool for building real-time geospatial metrics. By storing active entity IDs in location-based buckets and using timestamps as scores, you can answer questions like "how many supply units or demand units are active in this area right now?" without building a more complicated aggregation system.

This post walks through that pattern using supply and demand as the example, but the same approach works for many other use cases. The important part is not the business domain. The important part is the shape of the data: location-scoped buckets, unique entity IDs, and timestamps that make recent activity easy to query.

## The Problem

Many geospatial systems need to keep track of active entities across a large number of areas. Those entities might be drivers, customer requests, field agents, vehicles, devices, or anything else that can appear, disappear, and move over time.

The challenge is that the data is both high-churn and time-sensitive. Writes may happen constantly, but reads still need to stay fast. A metric is only useful if it reflects what is active now, not what happened hours ago. That is where a plain counter starts to feel limiting. It is easy to increment a counter, but harder to model recency, movement, expiry, and deduplication cleanly.

## The Core Idea

The pattern is to use a Redis ZSET as a time-indexed bucket for active entities in a location.

At the minimum, each bucket identifier should include:

- the metric type
- the location

The member inside the ZSET is the entity ID, and the score is the event timestamp.

That means a bucket can look like this:

```text
bucket = {metric_type}:{location}
member = {entity_id}
score  = {event_timestamp}
```

In more complex systems, you can extend the bucket identifier with extra dimensions. For a general guideline, though, type plus location is the part that matters most.

## Mapping Coordinates to a Location

Before anything can be written into Redis, raw coordinates need to be converted into a stable location key. Latitude and longitude are too granular to use directly because two nearby points should often be treated as part of the same area.

One common way to do this is with a grid index such as H3. The exact indexing system is less important than the outcome: nearby coordinates should map into a reusable location identifier that can be used as part of a Redis key. Once that location key exists, the rest of the write and read flow becomes straightforward.

## Writing Metrics into Redis

A write starts with an event. That event contains an entity ID, a metric type, coordinates, and a timestamp. The application converts the coordinates into a location key, chooses the appropriate bucket, and writes the entity into a sorted set.

For example, a supply event and a demand event in the same area could be written like this:

```text
ZADD supply:{location} {timestamp} {entity_id}
ZADD demand:{location} {timestamp} {entity_id}
```

This is useful for two reasons. First, the entity ID is unique inside the sorted set, which helps prevent duplicate entries for the same active unit. Second, the timestamp score makes the data naturally queryable by recency. Instead of maintaining a separate rolling counter, the set itself becomes the source of truth for which entities are currently active in that location.

If an entity reports activity again, the same member can be written with a newer score. In practice, that means the sorted set acts like a lightweight, time-aware index of active entities.

## Reading Metrics from Redis

Reading is where this model pays off. Instead of asking Redis for a stored counter value, the application asks how many members in a bucket fall within a recent time window.

For example, if the goal is to know how many active supply and demand units exist in the last two minutes for a location, the read can use `ZCOUNT`:

```text
ZCOUNT supply:{location} {min_timestamp} {max_timestamp}
ZCOUNT demand:{location} {min_timestamp} {max_timestamp}
```

Because time is encoded in the score, freshness becomes part of the data model itself. A "live" reading is simply a count over a recent range. This makes the approach flexible, since the same stored data can support different reading windows depending on the use case.

## Supply and Demand as an Example

A supply and demand system is a good example because both sides change quickly and both are tied to location. Imagine a driver goes online in one area, while customer requests start appearing in that same area. Each side writes into its own location-scoped bucket.

When the system needs a real-time reading, it counts how many recent supply entries and how many recent demand entries exist for that location. The result is a lightweight snapshot of the area. From there, the application can compute derived values such as a ratio, imbalance, or any other domain-specific decision metric.

Even though this example uses supply and demand, the pattern is broader than that. The same model can be used anywhere the question is "how many active entities of a certain kind exist in this area right now?"

## Freshness and Cleanup

Any real-time metric system needs a strategy for stale data. If old members are left in place forever and always counted, the results quickly stop reflecting reality.

There are two common ways to handle this. The first is to rely on time-windowed reads, where only members inside a recent range are counted. The second is to periodically remove old members from the sorted set. In practice, these approaches often work well together: reads stay accurate because they use a time window, and storage stays manageable because old entries are cleaned up in the background.

The exact retention window depends on the system. Some applications may care about the last thirty seconds, while others may care about the last few minutes. The important part is that the chosen window should reflect what "active" means in the product.

## Why Sorted Sets Work Well for This

Redis Sorted Sets are a strong fit for this pattern because they solve identity and recency in one structure. The member tells you which entity is active, while the score tells you when that activity happened.

That combination gives a few practical benefits. Writes are simple, reads are fast, duplicate entities are easier to reason about, and recent counts can be queried without building a separate aggregation pipeline. The same general pattern also adapts well to many metric types, as long as the bucket design stays intentional.

## Tradeoffs

This pattern is not a perfect fit for every problem. Bucket design matters because it determines what kinds of reads are easy later. If too much information is packed into the key, the system becomes harder to manage. If too little information is included, the reads may become too broad.

It is also worth noting that this is mainly a pattern for active-state tracking, not full historical analytics. If the primary goal is long-term reporting over raw events, Redis alone may not be the right place to do all of that work. But if the goal is fast operational reads over recent geospatial activity, sorted sets are a very practical choice.

## Closing Thoughts

The main idea is simple: convert coordinates into a reusable location key, store active entity IDs in Redis Sorted Sets, and use timestamps as scores so recent counts can be queried efficiently.

For me, this is one of the most useful Redis patterns for real-time geospatial systems because it stays easy to reason about while still handling fast writes and time-aware reads. If I needed to build a lightweight location-based metric system again, this is one of the first approaches I would reach for.
