#!/bin/bash

# Activate the virtual environment
source /workspace/tf-env/bin/activate

# starting Jupyter Lab by default (no other commands given)
if [ $# -eq 0 ]; then
    exec jupyter lab \
        --ip=0.0.0.0 \
        --port=8888 \
        --no-browser \
        --allow-root \
        --NotebookApp.token='' \
        --NotebookApp.password=''
else
    # Run whatever command was passed (e.g. bash, python, etc.)
    exec "$@"
fi