import { bright, cyan } from "../common/colors";
import { logi } from "../common/log";
import { fetch_all_last_30_days_v3_data } from "../server-tasks";

// Just triggering the v3 fetch task
// NOTE: Old implementation, prefer the node-based authenticated one
// check_and_fetch_previous_v3_activities_with_scripts(false); // false = no logging to file (only dev)
logi(bright(cyan("running 'run-v3-fetching-task.ts'-task!")));
fetch_all_last_30_days_v3_data(true);

logi(bright(cyan("'run-v3-fetching-task.ts' finished!")));
