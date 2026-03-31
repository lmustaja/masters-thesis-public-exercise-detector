# Data-collection


## How-to

- To get *all* data by day, run scripts while in "data-collection" directory
`cd data-collection`
-> then either fetch all by calling `./scripts/get-all-data.sh <yyyy-mm-dd>`, which calls all other by-day scripts with that date.

#### OR

- fetch each data type separately, for example:
`./scripts/get-activity-for-date.sh 2026-03-31`

---

*Collected data is gitignored and only kept locally for data-privacy reasons.*