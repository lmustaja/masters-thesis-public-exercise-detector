import numpy as np

def get_rolling_avg_array(input_arr_y, window_size, initial_value=0):
      avg_arr=np.zeros((0)) # avgs
      moving_window_values=[]
      window_width = int(window_size)
      half_width = int(window_width/2)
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
  print("interpolated_value: ", interpolated_value)
  return interpolated_value