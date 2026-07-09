
## Jupyter notebooks

I have following setup:

- podman-desktop (with cuda toolkit installed in default-podman rootful -machine)
- custom jupyter-server container based on nvidias base cuda container (matching my gpu cuda version)
- Idea is that the container can be started with whatever machine, just need to select correct cuda base container if you have different Gpu and cuda-version.
- Container has needed python and jupyter lab tools as well as gpu-based tensorflow for faster development

## Instructions (how to start - reference)

Build DockerFile (when in data-analysis/ folder)
```bash
podman build -t my-cuda128-tf-jupyter:2.0 .
```
Start container (using --mount to bind with problematic usernames having spaces).
hostwp/ == the pwd where container started
```bash
podman run -it --gpus all --mount type=bind,source="$(pwd)",target=/workspace/hostwp -p 8888:8888 --name my-cuda128-tf-jupyter-gpu localhost/my-cuda128-tf-jupyter:2.0 
```

- json to dataframes using `update_dataframe.py` (see ./data-analysis/readme.md)

### Troubleshooting

- if podman machine has trouble starting, run: 
`podman machine start`



### PLANNING

## Older references

#### .json to dataframes

Needed columns:
- utc-timestamp (tz accounted!)
- time_of_day (overlapping with other days time_of_day timestamps, 0 = 00:00)
- hr (with accuracy?)
- hr accuracy (calculated from previous interval size, logarithmic?)
- v4_mets (raw mets value)
- v4_mets accuracy? (might not be needed, need to check the data)
- v3_activity level (SEDENTARY, LIGHT,.. etc) - To numeric
- label? (i hate to put this in same df directly, but lets see)

Calculated other columns (enriched data)
- hr_minus_5min (or few other time-diff values, might be different for running,walking etc)
- hr_plus_5min (same here)
EDGE-DETECTION related columns
- derivative of hr (+ == growing, - == lowering)
- derivative + - 5min (and other variants)
- derivative of v4_mets (IMPORTANT! seems to best correlate with walking)
- derivative +-3min - 10min, pick best variants 
