
# Master's thesis TODOS

## Big points

- [x] Finalize the master thesis topic and title. (Currently: "Automatic Labeling Service for linking Exercise and multi-sensor Data for Enhanced Machine Learning Model Training" which is wrong - new refined idea needs to be updated)
- [x] WRITE IDEA-PAPER (for Topi first then for the school once approved by Topi)
- [x] SET UP: Time tracking tools and processes for the project (for better documentation and time management)
- [X] DECIDE AND SETUP: Note taking and journaling tools and processes.
- [X] START DATA COLLECTION: Implement the data collection process and start collecting data according to the finalized plan.
- [X] FINALIZE: Data collection plan and strategy (including data sources, collection methods, and storage solutions)
- [X] Do quick mid-collection analysis - is the data sufficient, can v4 data be more precise? -> result: yes, should collect v4 mets at least.
- [X] Do scripts for v4 API data collection (mets + ppi? what else?)
  - Subtasks:
  - [X] Data-Fetcher (node-server) auth + token refresh handling
  - [X] Data-Fetcher - logging
  - [X] Data-Fetcher - logging to file
  - [X] Data-Fetcher - fetching v4 activity data + saving to file
  - [X] Data-Fetcher - fetch also all v3 data (along new v4) + save to file
  - [X] FIX: data fetcher /v3/ automatic authentication and data-fetch (without scripts)
  - [X] ADD: data fetcher /v3/ rest of the data, exerices, skincontacts + checking missing data for last 30 days for all v3 aswell

- [ ] Refine data-collection plan to reflect found issues and refine timeline to match the needs. (Need to do some data-analysis first to recognize the pain-points)

## Smaller points

### Data-collection
- [ ] Script or node-ts task for parsing through daily-notes for relevant labels
- [ ] Reformatter for all/exercises, they contain duplicate data - > to 1 file
- [ ] DF - Add better error-case handling (not just logging out errors)?
- [ ] 

### Data-analysis
- [ ] Graph-plotting for different orders of derivative of hr and mets
  - [ ] Any useful characteristics in that? -> write down results
- [ ] Script to go through (formatted?) labels and corresponding data
  - [ ] v1 for Quick-look of the data and labels - labeling quality?
  - [ ] v2 - better formatted version - aimed towards the final usage

### Microservice
- [ ] Setup java-tools (spring?) for REST API microservice development
- [ ] Setup logging tools (check free options?)
- [ ] Docker/podman for containerized application
- [ ] 