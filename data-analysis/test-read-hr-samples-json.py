import json
from datetime import datetime
# datetime.strptime("2012-may-31 19:00", "%Y-%b-%d %H:%M")
# datetime.datetime(2012, 5, 31, 19, 0)
import matplotlib.pyplot as plt
# import datetime
import numpy as np
from helpers import get_interpolated_sample_value
from helpers import get_rolling_avg_array
from helpers import read_hr_samples_x_y_and_xsecs

# dates = ["26", "27", "28"]
month = "04"
dates = ["02"]

for hdate in dates:
  arr_x, arr_y, arr_x_seconds = read_hr_samples_x_y_and_xsecs(month, hdate)
    
  # get_closest_hrsample_value(arr_x, arr_y, "10:00:00")
  ## Creating array of picked values in 5 min intervals
  arr2_x=np.zeros((0)) # time values
  arr2_y=np.zeros((0)) # hr-values
  minutes_in_day=60*24
  for i in range(0,minutes_in_day, 5):
    hour_and_minute=divmod(i, 60)
    hour   = str(hour_and_minute[0])
    minute = str(hour_and_minute[1])
    if len(hour)<2:
      hour = "0"+hour
    if len(minute)<2:
      minute= "0"+minute
    time_string = f"{hour}:{minute}:00"
    time_seconds = int(hour)*60*60 + int(minute)*60
    print("time_string= ",time_string)
    print("time_seconds= ",time_seconds)
    # picked_hr_value=get_closest_hrsample_value(arr_x,arr_y,time_string)
    # interp_value = get_interpolated_hrsample_value(arr_x, arr_y, time_string)
    interp_value = get_interpolated_sample_value(arr_x_seconds, arr_y, time_seconds)
    # closest_val = get_closest_hrsample_value(arr_x, arr_y, time_string) 
    # print(f"interp_value = {interp_value} (matching closest val: {closest_val})")
    arr2_x = np.append(arr2_x, datetime.strptime(f"{time_string}", "%H:%M:%S"))
    arr2_y = np.append(arr2_y, interp_value) # interpolated value is more accurate


  ## Since all data is in same intervals in second arrays, we can calculate rollling average to third array
  ## Third array - rolling average (30mins)
  arr3_x=np.copy(arr2_x)
  arr3_y=get_rolling_avg_array(arr2_y, 6)
    
  ## Fourth array - rolling average (60mins)
  arr4_x=np.copy(arr2_x)
  arr4_y=np.zeros((0)) # hr-avgs
  last_12_values=[]
  for i in range(0, len(arr2_y)):
    val_at_i = arr2_y[i]
    last_12_values.append(val_at_i)
    if len(last_12_values)>12:
      last_12_values.pop(0)
    # print("last 12 values = ", last_12_values) 
    rolling_avg = np.sum(last_12_values)/len(last_12_values)
    arr4_y = np.append(arr4_y, rolling_avg)
    
  ## Fifth array - rolling average (120mins) CENTERED!!
  arr5_x=np.copy(arr2_x)
  arr5_y=get_rolling_avg_array(arr2_y, 24)

  ### After arrays initialized, start plotting

  plt.figure(figsize=(10,6))
  plt.plot(arr_x,arr_y)
  plt.show()

  ##Show second array with 5 min picked values only
  
  plt.figure(figsize=(10,6))
  plt.plot(arr2_x,arr2_y)
  plt.show()
  
  # show third - rolling 30min avg plot
  plt.figure(figsize=(10,6))
  plt.plot(arr3_x,arr3_y)
  plt.show()
  # show fourth - rolling 60min avg plot
  plt.figure(figsize=(10,6))
  plt.plot(arr4_x,arr4_y)
  plt.show()
  # show fifth - rolling 120min avg plot
  fig, axs = plt.subplots(1,1, figsize=(10,6))
  # plt.figure(figsize=(10,6))
  # axs.yaxis.set
  axs.grid(True)
  axs.plot(arr2_x,arr2_y)
  axs.plot(arr5_x,arr5_y)
  # plt.ylim(40,180)
  plt.ylim(bottom=40)
  plt.show()