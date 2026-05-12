import { check_and_fetch_previous_v3_activities_with_scripts } from "../server-tasks";

// Just triggering the v3 fetch task
check_and_fetch_previous_v3_activities_with_scripts(false); // false = no logging to file (only dev)
