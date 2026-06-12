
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

### Troubleshooting

- if podman machine has trouble starting, run: 
`podman machine start`



