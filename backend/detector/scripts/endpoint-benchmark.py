import json 
import statistics 
import time 
import urllib.request

##
BATCH_ENDPOINT_URL = "http://127.0.0.1:8085/api/predict/batch"
WINDOWS = 1410
REPEATS = 100
WARMUP  = 5

## one full day of inputs
window = [[70.0] * 30, [1.25] * 30]
body = json.dumps([window] * WINDOWS).encode()

HEADERS = {"Content-Type": "application/json"}

def call_the_endpoint():
  reqst = urllib.request.Request(BATCH_ENDPOINT_URL, data=body, headers=HEADERS)
  start_time = time.perf_counter()
  with urllib.request.urlopen(reqst) as resp:
    respjson = json.loads(resp.read())
    print(resp.status, len(respjson["probabilities"]), respjson["probabilities"][:5])
  return (time.perf_counter()-start_time) * 1000 # to ms

## few warmup calls first
print("Warming up..")
for i in range(WARMUP):
  call_the_endpoint()

print(f"sending {REPEATS} requests one by one..")
print("------------------------------------------------------")
times = []
for i in range(REPEATS):
  print(f"call {i}..")
  t = call_the_endpoint()
  times.append(t)
times.sort()
print(f"payload {len(body)/1024:.0f} kB, {REPEATS} requests.")
print(f"mean {statistics.mean(times):.1f} ms, median {statistics.median(times):.1f} ms")
print(f"min {times[0]:.1f} ms, max {times[-1]:.1f} ms, 95th percentile {times[int(0.95*REPEATS)]:.1f} ms.")
