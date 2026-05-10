#!/bin/bash

## task: "C:\Program Files\Git\usr\bin\bash.exe" 
# + extra args: -lic "~/Projects/my-masters-thesis/data-collection/data-fetcher-node/server-starter.sh"
command="npm run start-auto" # to clean, build and start the server
mintty --dir "$MY_USER_ROOT/Projects/my-masters-thesis/data-collection/data-fetcher-node" -e $command
# end.