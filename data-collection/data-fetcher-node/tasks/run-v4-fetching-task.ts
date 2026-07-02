import { bright, cyan } from "../common/colors";
import { logi } from "../common/log";
import { check_and_fetch_previous_v4_activities } from "../server-tasks";

// Just triggering the v3 fetch task
// NOTE: Old implementation, prefer the node-based authenticated one
// check_and_fetch_previous_v3_activities_with_scripts(false); // false = no logging to file (only dev)
logi(bright(cyan("running 'run-v4-fetching-task.ts'-task!")));
check_and_fetch_previous_v4_activities(true); // ignore_last_checked=true // ALSO FETCHES yesterdays v3 data!!

logi(bright(cyan("'run-v4-fetching-task.ts' finished!")));
