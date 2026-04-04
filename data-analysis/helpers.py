import numpy as np
import json
from datetime import datetime

def get_rolling_avg_array(input_arr_y, window_size):
      avg_arr=np.zeros((0)) # avgs
      moving_window_values=[]
      window_width = int(window_size)
      assert window_size%2==0, "INPUT ERROR: the given window_size must be EVEN number"
      half_width = int(window_width/2)
      initial_value = input_arr_y[0]
      for i in range(-half_width, len(input_arr_y)+half_width-1):
        val_at_i = initial_value
        if i>=0:
          val_at_i = input_arr_y[min(i, len(input_arr_y)-1)] ## limit over values to len
        moving_window_values.append(val_at_i)
        if len(moving_window_values)>window_width:
          moving_window_values.pop(0)
        # print("moving_window_values = ", moving_window_values) 
        rolling_avg = np.sum(moving_window_values)/len(moving_window_values)
        if i>=0 and len(moving_window_values)==window_width:
          avg_arr = np.append(avg_arr, rolling_avg)
      return avg_arr

## interpolation example:
# day = np.array([2, 4, 7])
# gold_price = np.array([55, 58, 65])
# # find the value of gold on day 3
# day3_value = np.interp(3, day, gold_price)
# print("The value of gold on day 3 is", day3_value)
# """Usage: returns interpolated value between two samples, when both arrays contain numeric values"""
def get_interpolated_sample_value(arr_x_seconds, arr_y, timeSeconds):
  assert(len(arr_x_seconds)==len(arr_y))
  # datetime_from_str=datetime.strptime(f"{timeStr}", "%H:%M:%S")
  # interpolated_value=np.interp(datetime_from_str, arr_x, arr_y)
  interpolated_value=np.interp(timeSeconds, arr_x_seconds, arr_y)
  # print("interpolated_value: ", interpolated_value)
  return interpolated_value

HR_SAMPLES_KEY="heart_rate_samples"
def read_hr_samples_x_y_and_xsecs(month, date):
  with open(f'../data-collection/data/2026-{month}-{date}/continuous-heart-rate.json') as f:
    d = json.load(f)
    # print(d)
    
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
  ## finally, return collected array
  return arr_x, arr_y, arr_x_seconds
    