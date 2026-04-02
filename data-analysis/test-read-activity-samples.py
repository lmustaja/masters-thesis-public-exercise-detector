import json
from datetime import datetime
import matplotlib.pyplot as plt
import numpy as np
import matplotlib.ticker as ticker
from matplotlib.dates import HOURLY, AutoDateFormatter, AutoDateLocator, ConciseDateFormatter, num2date

ACTIVITY_SAMPLES_KEY = "samples"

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

def get_interpolated_hrsample_value(arr_x_seconds, arr_y, timeSeconds):
  assert(len(arr_x_seconds)==len(arr_y))
  # datetime_from_str=datetime.strptime(f"{timeStr}", "%H:%M:%S")
  # interpolated_value=np.interp(datetime_from_str, arr_x, arr_y)
  interpolated_value=np.interp(timeSeconds, arr_x_seconds, arr_y)
  print("interpolated_value: ", interpolated_value)
  return interpolated_value
   


# dates = ["26", "27", "28"]
month = "04"
dates = ["02"]
FILE_NAME="activities.json"

for hdate in dates:
  with open(f'../data-collection/data/2026-{month}-{hdate}/{FILE_NAME}') as f:
      d = json.load(f)
      print(d)

      # creating arrays for plotting
      arr_x = np.zeros((0)) # time values
      arr_y = np.zeros((0)) # hr-values
      arr_x_seconds = np.zeros((0))
      arr2_y = np.zeros((0))

      activity_samples_obj = d[ACTIVITY_SAMPLES_KEY]
      print("activity_samples_obj = ", activity_samples_obj)
      activity_steps = activity_samples_obj["steps"]["samples"]
      activity_total_steps = activity_samples_obj["steps"]["total_steps"]
      activity_step_interval_ms = activity_samples_obj["steps"]["interval_ms"]
      activity_zones = activity_samples_obj["activity_zones"]
      cumulative_steps=0
      for step in activity_steps:
          # print(hrsample)
          steps = step['steps'] # int
          timestamp = step['timestamp'] #format: "2026-03-26T10:05"
          timestamp_hhmm = timestamp[11::] # cuts off year-month-day+T
          print("timestamp_hhmm = ", timestamp_hhmm)
          # str_time = 
          sample_datetime=datetime.strptime(f"{timestamp_hhmm}:00", "%H:%M:%S")
          time_seconds = sample_datetime.hour * 60 * 60 
          time_seconds += sample_datetime.minute * 60
          time_seconds += sample_datetime.second
          print(f"time: {timestamp_hhmm} in seconds = {time_seconds}")
          print(f"steps: {steps}, timestamp: {timestamp}")
          arr_x = np.append(arr_x, sample_datetime)
          arr_y = np.append(arr_y, steps)
          # arr_x_seconds = np.append(arr_x_seconds, time_seconds)
          ## creating another y values array, cumulative steps
          cumulative_steps+=int(steps)
          arr2_y = np.append(arr2_y, cumulative_steps)
      

      def get_zone_value(zone:str):
        match zone:
          case "SLEEP": return 0.0
          case "LIGHT": return 1.0
          case "SEDENTARY": return 2.0
          case "MODERATE": return 3.0
          case "VIGOROUS": return 4.0
        return 0.0


      arr3_x = np.zeros((0)) # time values
      arr3_y = np.zeros((0)) # zone values
      ## getting activity zones
      activity_zone_samples = activity_samples_obj["activity_zones"]["samples"]
      for zone_sample in activity_zone_samples:
        zone = zone_sample["zone"]
        timestamp = zone_sample['timestamp'] #format: "2026-03-26T10:05"
        timestamp_hhmm = timestamp[11::] # cuts off year-month-day+T
        if len(timestamp_hhmm)>5:
          print(f'WARNING! timestamp {timestamp_hhmm} is too long!')
          timestamp_hhmm = timestamp_hhmm[0:5]
          print("resulting timestamp_hhmm = ", timestamp_hhmm)
        sample_datetime=datetime.strptime(f"{timestamp_hhmm}:00", "%H:%M:%S")
        
        zone_value = get_zone_value(zone)

        arr3_x = np.append(arr3_x, sample_datetime)
        # arr3_y = np.append(arr3_y, zone)
        arr3_y = np.append(arr3_y, zone_value)
      
      ## rolling average (120mins) CENTERED!!
      arr5_x=np.copy(arr3_x)
      arr5_y=np.zeros((0)) # avgs
      moving_window_values=[]
      window_width = 12
      half_width = int(window_width/2)
      for i in range(-half_width, len(arr3_y)+half_width-1):
        val_at_i = 0
        if i>=0:
          val_at_i = arr3_y[min(i, len(arr3_y)-1)] ## limit over values to len
        moving_window_values.append(val_at_i)
        if len(moving_window_values)>window_width:
          moving_window_values.pop(0)
        # print("moving_window_values = ", moving_window_values) 
        rolling_avg = np.sum(moving_window_values)/len(moving_window_values)
        if i>=0 and len(moving_window_values)==window_width:
          arr5_y = np.append(arr5_y, rolling_avg)

      ### Plotting

      plt.figure(figsize=(10,6))
      # plt.plot(arr_x,arr_y)  # steps
      # plt.plot(arr_x,arr2_y) # cumulative_steps
      # plt.plot(arr3_x, arr3_y)
      plt.plot(arr5_x, arr5_y)
      plt.locator_params('x', True)
      plt.show()


      def my_func_formatter(x, pos):
        # pos = index+1 of the total locator count
        # x = ?          
        print(f"x = {x}")
        # time_seconds = x.hour * 60 * 60 
        # time_seconds += x.minute * 60
        # time_seconds += x.second
        
        # return f'{x},{pos}'
        return f'{x},{pos}'

      fig, axs = plt.subplots(1,1, figsize=(10,6))
      # axs.xaxis.tick_params(which="major", width=1.00, length=5)
      # axs.xaxis.set_major_locator(ticker.MaxNLocator(3))
      # axs.xaxis.set_major_formatter(ticker.FuncFormatter(my_func_formatter))
      locator = AutoDateLocator()
      locator.intervald[HOURLY] = [1]  # only show every 1 hours
      axs.xaxis.set_major_locator(locator)
      # formatter = AutoDateFormatter(locator)
      # formatter.scaled[1/(24*60)] = '%M:%S' # only show min and sec
      # formatter.scaled[1/(24*60)] = '%H:%M' # only show hour and min  
      # axs.xaxis.set_major_formatter(formatter)
      
      def my_format_function(x, pos=None):
        x = num2date(x)
        # fmt = '%H:%M'
        fmt = '%H'
        label = x.strftime(fmt)
        return label
      
      # formatter = AutoDateFormatter(locator)
      # formatter.scaled[1/(24*60)] = my_format_function
      my_formats=['%Y', '%b', '%d', '%H', '%H', '%S.%f']
      formatter = ConciseDateFormatter(locator, formats=my_formats)
      axs.grid(True)

      axs.xaxis.set_major_formatter(formatter)
      axs.plot(arr3_x, arr3_y)
      axs.plot(arr5_x, arr5_y)
      plt.ylim(bottom=0,top=3.3)
      plt.show()