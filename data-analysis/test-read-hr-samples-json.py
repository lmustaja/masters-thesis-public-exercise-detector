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


# dates = ["26", "27", "28"]
month = "04"
dates = ["02"]

## function for picking the closest sample (for unified data-array creation)
def get_closest_hrsample_value(arr_x, arr_y, timeStr):
   assert(len(arr_x)==len(arr_y))
   datetime_from_str=datetime.strptime(f"{timeStr}", "%H:%M:%S")
   print("datetime_from_str = ", datetime_from_str)
   for i in range(len(arr_x)):
      date_time_iter=arr_x[i]
      # print("date_time_iter = ", date_time_iter)
      difference = datetime_from_str-date_time_iter
      # datetime.second
      # print("difference: ", difference)
      seconds_in_day = 24 * 60 * 60
      diff_seconds = difference.days * seconds_in_day + difference.seconds
      if diff_seconds<301: # if diff <5mins
        print("difference in seconds: ", diff_seconds)
        closest_sample = arr_y[i]
        print("closest_sample = ", closest_sample)
        print("closest time = ", date_time_iter)
        return closest_sample
   # as default, return first value
   return arr_y[0]

## interpolation example:
# day = np.array([2, 4, 7])
# gold_price = np.array([55, 58, 65])
# # find the value of gold on day 3
# day3_value = np.interp(3, day, gold_price)
# print("The value of gold on day 3 is", day3_value)
def get_interpolated_hrsample_value(arr_x_seconds, arr_y, timeSeconds):
  assert(len(arr_x_seconds)==len(arr_y))
  # datetime_from_str=datetime.strptime(f"{timeStr}", "%H:%M:%S")
  # interpolated_value=np.interp(datetime_from_str, arr_x, arr_y)
  interpolated_value=np.interp(timeSeconds, arr_x_seconds, arr_y)
  print("interpolated_value: ", interpolated_value)
  return interpolated_value
   


for hdate in dates:
  with open(f'../data-collection/data/2026-{month}-{hdate}/continuous-heart-rate.json') as f:
      d = json.load(f)
      print(d)
      # for key in d:
          # print(key)
          # for data in d[key]:
              # print(data)

      # plotting hr samples data
      arr_x = np.zeros((0)) # time values
      arr_y = np.zeros((0)) # hr-values
      arr_x_seconds = np.zeros((0))

      heart_rate_data = d[HR_SAMPLES_KEY]
      for hrsample in heart_rate_data:
          # print(hrsample)
          heart_rate = hrsample['heart_rate']
          time = hrsample['sample_time']
          # str_time = 
          sample_datetime=datetime.strptime(f"{time}", "%H:%M:%S")
          time_seconds = sample_datetime.hour * 60 * 60 
          time_seconds += sample_datetime.minute * 60
          time_seconds += sample_datetime.second
          # print(f"time: {time} in seconds = {time_seconds}")
          arr_x = np.append(arr_x, sample_datetime)
          arr_y = np.append(arr_y, heart_rate)
          arr_x_seconds = np.append(arr_x_seconds, time_seconds)
      # print(arr_y)
      
      ##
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
        interp_value = get_interpolated_hrsample_value(arr_x_seconds, arr_y, time_seconds)
        closest_val = get_closest_hrsample_value(arr_x, arr_y, time_string) 
        print(f"interp_value = {interp_value} (matching closest val: {closest_val})")
        arr2_x = np.append(arr2_x, datetime.strptime(f"{time_string}", "%H:%M:%S"))
        arr2_y = np.append(arr2_y, interp_value) # interpolated value is more accurate


      ## Since all data is in same intervals in second arrays, we can calculate rollling average to third array
      ## Third array - rolling average (30mins)
      arr3_x=np.copy(arr2_x)
      arr3_y=np.zeros((0)) # hr-avgs
      last_6_values=[]
      for i in range(0, len(arr2_y)):
        val_at_i = arr2_y[i]
        last_6_values.append(val_at_i)
        if len(last_6_values)>5:
          last_6_values.pop(0)
        # print("last 6 values = ", last_6_values) 
        rolling_avg = np.sum(last_6_values)/len(last_6_values)
        arr3_y = np.append(arr3_y, rolling_avg)
        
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
      arr5_y=np.zeros((0)) # hr-avgs
      moving_window_values=[]
      window_width = 12
      half_width = int(window_width/2)
      for i in range(-half_width, len(arr2_y)+half_width-1):
        val_at_i = 60
        if i>=0:
          val_at_i = arr2_y[min(i, len(arr2_y)-1)] ## limit over values to len
        moving_window_values.append(val_at_i)
        if len(moving_window_values)>window_width:
          moving_window_values.pop(0)
        # print("moving_window_values = ", moving_window_values) 
        rolling_avg = np.sum(moving_window_values)/len(moving_window_values)
        if i>=0 and len(moving_window_values)==window_width:
          arr5_y = np.append(arr5_y, rolling_avg)
      
      ### After arrays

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