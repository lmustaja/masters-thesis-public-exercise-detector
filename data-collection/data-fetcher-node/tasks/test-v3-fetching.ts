import { check_and_fetch_previous_v3_activities } from "../server-tasks";

// Just triggering the v3 fetch task
check_and_fetch_previous_v3_activities(false); // false = no logging to file (only dev)
