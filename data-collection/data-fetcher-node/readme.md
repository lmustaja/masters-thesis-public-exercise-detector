
# Data-fetcher (node server)

## Purpose

Data-fetcher should handle following responsibilities:
- **Fetches** new v3 or v4 -data periodically from Polar Accesslink API
- **Refreshes** authentication tokens
- **Saves** fetched new data to file

## Quick reference

1. `npm install` - install dependencies
2. `npm run build` - build index.js from ts-sources
3. `npm start` - starts the server by running `node build/index.js`

## Debugging

### find and terminate hanging server node-process
*(Note: using git-bash - in my win10 - your mileage may vary)*

* `ps -ef` - find processes and PIDs
* `netstat -ano | grep "LISTENING" | grep ":8081"` - find all listening servers - with port 8081 (last col is PID)
* `tasklist | findstr "<pid>"` - find what task that PID is
* Then using CMD and `taskkill /PID <pid> /F` (/F if needed)

OR
* go to http://localhost:8081/shutdown - to send shutdown request - server self-terminates.

## Notes & Design

### Must have
- Should handle token refreshing safely and without compromising tokens
- Should only save to safe paths
- Fetch **yesterday's** data only - that way data has all the samples always - no partly filled days.

### Optional
- Check if data exists already - prevent fetch if existing data.

---

### Server starting - timed os task?
- At least 1 working solution - just use Tasks and run `node index.js` with correct folder. - run at login.

---

### Token handling 
#### Saving / Caching ?
 - refresh-token: cannot just cache in memory - must save refresh-token to file for next restart
 - token TTL - save to file too? or just in-memory?

#### Triggers - when to refresh 
 - A - **Before every request** - (simple to implement - always calls token/)
 - B - **Conditionally -timed** - (timer & at server start?) (less frequent, not best)
 - C - **Conditionally -fail-first** - use same until token failure - **only then refresh**
 - D - **Token TTLs** - Read the actual token live time - keep token TTL-data and compare constantly - refresh when about to outlive - or when new request is asked - refresh before the request

 -> At start - should just Do **A** - always refresh (works 100% of the time)

 