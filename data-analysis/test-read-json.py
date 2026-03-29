import json
from datetime import datetime
# datetime.strptime("2012-may-31 19:00", "%Y-%b-%d %H:%M")
# datetime.datetime(2012, 5, 31, 19, 0)
import matplotlib.pyplot as plt
# import datetime
import numpy as np

# x = np.array([datetime.datetime(2013, 9, 28, i, 0) for i in range(24)])
# y = np.random.randint(100, size=x.shape)

# plt.plot(x,y)
# plt.show()

HR_SAMPLES_KEY = "heart_rate_samples"

## just testing numpy first
# arr1 = np.zeros((1), str)
# print("arr1=",arr1)
# arr1 = np.append(arr1, "testval")
# print("arr1=",arr1)


dates = ["26", "27", "28"]

for hdate in dates:
  with open(f'../data-collection/data/2026-03-{hdate}/continuous-heart-rate.json') as f:
      d = json.load(f)
      print(d)
      # for key in d:
          # print(key)
          # for data in d[key]:
              # print(data)

      # plotting hr samples data
      arr_x = np.zeros((0)) # time values
      arr_y = np.zeros((0)) # hr-values

      heart_rate_data = d[HR_SAMPLES_KEY]
      for hrsample in heart_rate_data:
          # print(hrsample)
          heart_rate = hrsample['heart_rate']
          time = hrsample['sample_time']
          # str_time = 
          arr_x = np.append(arr_x, datetime.strptime(f"{time}", "%H:%M:%S"))
          arr_y = np.append(arr_y, heart_rate)
      # print(arr_y)
      plt.figure(figsize=(10,6))
      plt.plot(arr_x,arr_y)
      plt.show()