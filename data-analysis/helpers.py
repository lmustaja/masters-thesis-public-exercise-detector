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

def sampletime_to_dayseconds(sample_datetime):
  time_seconds = sample_datetime.hour * 60 * 60 
  time_seconds += sample_datetime.minute * 60
  time_seconds += sample_datetime.second
  return time_seconds

## '1' -> '01'
def zeropad(val):
  if val<10:
    return f"0{val}"
  return val

## dayseconds = seconds from the start of the day
def dayseconds_to_sampletime(dayseconds):
  print("dayseconds_to_sampletime() dayseconds = ", dayseconds)
  intDaySeconds = int(dayseconds)
  if not dayseconds: 
    print("dayseconds NOT detected - resulting in 00:00:00 sampletime..")
    return datetime.strptime(f"00:00:00", "%H:%M:%S")
  remSeconds = int(intDaySeconds % 60)
  fullMinuteSeconds = int(intDaySeconds-remSeconds)
  fullMinutes = int(fullMinuteSeconds/60)
  remMinutes = int(fullMinutes % 60) 
  fullHours = int((fullMinutes-remMinutes) / 60)
  timeString = f"{zeropad(fullHours)}:{zeropad(remMinutes)}:{zeropad(remSeconds)}"
  print("dayseconds converted to timestring: ", timeString)
  return datetime.strptime(f"{timeString}", "%H:%M:%S")

def dayseconds_to_fulldate_sampletime(dayseconds, year, month, day):
  print("dayseconds_to_fulldate_sampletime() dayseconds = ", dayseconds)
  dateString = f"{year[2:]}/{month}/{day}"
  intDaySeconds = int(dayseconds)
  if not dayseconds: 
    print("dayseconds NOT detected - resulting in 00:00:00 sampletime..")
    return datetime.strptime(f"{dateString} 00:00:00", f"%y/%m/%d %H:%M:%S")
  remSeconds = int(intDaySeconds % 60)
  fullMinuteSeconds = int(intDaySeconds-remSeconds)
  fullMinutes = int(fullMinuteSeconds/60)
  remMinutes = int(fullMinutes % 60) 
  fullHours = int((fullMinutes-remMinutes) / 60)
  timeString = f"{zeropad(fullHours)}:{zeropad(remMinutes)}:{zeropad(remSeconds)}"
  print("dayseconds converted to fulldate dateString + timestring: ", [dateString, timeString])
  return datetime.strptime(f"{dateString} {timeString}", f"%y/%m/%d %H:%M:%S")

def get_derivative_of_values(input_arr_x_secs):
  assert len(input_arr_x_secs)>1
  arr2_x_secs=np.zeros((0))
  prev_val = input_arr_x_secs[0]
  arr2_x_secs = np.append(arr2_x_secs, 0) ## first value is 0, no reference yet to prev values
  for i in range(1, len(input_arr_x_secs)):
    val = input_arr_x_secs[i]
    diff = val-prev_val
    print("val = ", val, " diff = ", diff)
    arr2_x_secs = np.append(arr2_x_secs, diff) ## append diff value
    prev_val = val # last: save new prev_val == val
  return arr2_x_secs # contains differences to prev values = "slope" = derivative

def get_steady_continuous_values(input_arr_x_secs, input_arr_y, interval_secs):
  ## turns truncated sample streams to full continuous samples per given interval
  arr2_x=np.zeros((0)) # time values (sampletime)
  arr2_x_seconds=np.zeros((0)) # time values as seconds
  arr2_y=np.zeros((0)) # steady continuous values
  print("get_steady_continous_values() - input arr size: "+str(len(input_arr_x_secs)))
  seconds_in_day=60*60*24
  pick_i = 1
  previous_valid_sample_y=input_arr_y[0]
  previous_valid_sample_x_secs=input_arr_x_secs[0]
  for i in range(0,seconds_in_day, interval_secs):
    totalseconds = i
    minutes_and_second = divmod(i, 60)
    totalminutes = minutes_and_second[0]
    hour_and_minute=divmod(totalminutes, 60)
    hour   = str(hour_and_minute[0])
    minute = str(hour_and_minute[1])
    second = str(minutes_and_second[1])
    if len(hour)<2:
      hour = "0"+hour
    if len(minute)<2:
      minute= "0"+minute
    if len(second)<2:
      second= "0"+second
    time_string = f"{hour}:{minute}:{second}"
    time_seconds = int(hour)*60*60 + int(minute)*60 + int(second)
    assert time_seconds==totalseconds
    # print("time_string= ",time_string)
    # print("time_seconds= ",time_seconds)
    ## -- Picking either last available value (continuing - no difference)
    ## -- OR the next value (x_secs matches to next value)
    next_sample_xsecs = input_arr_x_secs[pick_i]
    if totalseconds>=previous_valid_sample_x_secs and totalseconds<next_sample_xsecs:
      # no actions
      print("no new sample found yet. using prev sample.. totalseconds: "+str(totalseconds)+". next sample xsecs: "+str(next_sample_xsecs))
    if totalseconds>=next_sample_xsecs:
      # reached next real sample xsecs - point to next sample
      loop_i=0
      if (pick_i<len(input_arr_x_secs)-1):
        while (pick_i<len(input_arr_x_secs)-1) and (next_sample_xsecs+interval_secs)>input_arr_x_secs[pick_i] and loop_i<10:
          loop_i+=1
          pick_i +=1 # find next suitable pos (over, or eq the interval higher)
          print("picking next [pick_i, loop_i] = "+str([pick_i, loop_i]))
      else:
        print("end of input array reached! pick_i = ", pick_i)
    previous_valid_sample_y = input_arr_y[pick_i-1]
    ## pick value and save x,y and xsecs
    picked_value = previous_valid_sample_y
    print("picked_value = ", picked_value)
    
    arr2_x = np.append(arr2_x, datetime.strptime(f"{time_string}", "%H:%M:%S"))
    arr2_y = np.append(arr2_y, picked_value) # picked value (previous value continued until next noted)
    arr2_x_seconds = np.append(arr2_x_seconds, time_seconds)
  print("get_steady_continous_values() - output arr size: "+str(len(arr2_x_seconds)))
  return arr2_x, arr2_y, arr2_x_seconds

def get_steady_interpolated_values(input_arr_x_secs, input_arr_y, interval_min=5):
  ## Creating array of picked values in GIVEN (5) min intervals
  arr2_x=np.zeros((0)) # time values
  arr2_x_seconds=np.zeros((0)) # time values as seconds
  arr2_y=np.zeros((0)) # interpolated-values
  minutes_in_day=60*24
  for i in range(0,minutes_in_day, interval_min):
    hour_and_minute=divmod(i, 60)
    hour   = str(hour_and_minute[0])
    minute = str(hour_and_minute[1])
    if len(hour)<2:
      hour = "0"+hour
    if len(minute)<2:
      minute= "0"+minute
    time_string = f"{hour}:{minute}:00"
    time_seconds = int(hour)*60*60 + int(minute)*60
    # print("time_string= ",time_string)
    # print("time_seconds= ",time_seconds)
    # picked_hr_value=get_closest_hrsample_value(arr_x,arr_y,time_string)
    # interp_value = get_interpolated_hrsample_value(arr_x, arr_y, time_string)
    interp_value = get_interpolated_sample_value(input_arr_x_secs, input_arr_y, time_seconds)
    # closest_val = get_closest_hrsample_value(arr_x, arr_y, time_string) 
    # print(f"interp_value = {interp_value} (matching closest val: {closest_val})")
    arr2_x = np.append(arr2_x, datetime.strptime(f"{time_string}", "%H:%M:%S"))
    arr2_y = np.append(arr2_y, interp_value) # interpolated value is more accurate
    arr2_x_seconds = np.append(arr2_x_seconds, time_seconds)
  return arr2_x, arr2_y, arr2_x_seconds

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
        time_seconds = sampletime_to_dayseconds(sample_datetime)
        # print(f"time: {time} in seconds = {time_seconds}")
        arr_x = np.append(arr_x, sample_datetime)
        arr_y = np.append(arr_y, heart_rate)
        arr_x_seconds = np.append(arr_x_seconds, time_seconds)
  ## finally, return collected array
  return arr_x, arr_y, arr_x_seconds

def get_zone_value(zone:str):
  match zone:
    case "SLEEP": return 0.0
    case "LIGHT": return 1.0
    case "SEDENTARY": return 2.0
    case "MODERATE": return 3.0
    case "VIGOROUS": return 4.0
  return 0.0

def read_activity_samples_x_y_and_xsecs(month, day):
  ACTIVITIES_FILE_NAME="activities.json"
  ACTIVITY_SAMPLES_KEY="samples"
  with open(f'../data-collection/data/2026-{month}-{day}/{ACTIVITIES_FILE_NAME}') as f:
      d = json.load(f)
      # print(d)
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
          # print("timestamp_hhmm = ", timestamp_hhmm)
          # str_time = 
          sample_datetime=datetime.strptime(f"{timestamp_hhmm}:00", "%H:%M:%S")
          time_seconds = sampletime_to_dayseconds(sample_datetime)
          # print(f"time: {timestamp_hhmm} in seconds = {time_seconds}")
          # print(f"steps: {steps}, timestamp: {timestamp}")
          arr_x = np.append(arr_x, sample_datetime)
          arr_y = np.append(arr_y, steps)
          # arr_x_seconds = np.append(arr_x_seconds, time_seconds)
          ## creating another y values array, cumulative steps
          cumulative_steps+=int(steps)
          arr2_y = np.append(arr2_y, cumulative_steps)
          arr_x_seconds = np.append(arr_x_seconds, time_seconds)
  return arr_x, arr_y, arr_x_seconds, arr2_y

def read_activity_zonesamples_x_y_and_xsecs(month, day):
  ACTIVITIES_FILE_NAME="activities.json"
  ACTIVITY_SAMPLES_KEY="samples"
  with open(f'../data-collection/data/2026-{month}-{day}/{ACTIVITIES_FILE_NAME}') as f:
    d = json.load(f)
    # print(d)
    arr_x_zones = np.zeros((0)) # time values
    arr_y_zones = np.zeros((0)) # hr-values
    arr_x_zones_seconds = np.zeros((0))
    arr_y_numzones = np.zeros((0))
    activity_samples_obj = d[ACTIVITY_SAMPLES_KEY]
    ## getting activity zones
    activity_zone_samples = activity_samples_obj["activity_zones"]["samples"]
    for zone_sample in activity_zone_samples:
      zone = zone_sample["zone"]
      timestamp = zone_sample['timestamp'] #format: "2026-03-26T10:05"
      timestamp_hhmm = timestamp[11::] # cuts off year-month-day+T
      if len(timestamp_hhmm)>5:
        # print(f'WARNING! timestamp {timestamp_hhmm} is too long!')
        timestamp_hhmm = timestamp_hhmm[0:5]
        # print("resulting timestamp_hhmm = ", timestamp_hhmm)
      sample_datetime=datetime.strptime(f"{timestamp_hhmm}:00", "%H:%M:%S")
      time_seconds = sampletime_to_dayseconds(sample_datetime)
      zone_value = get_zone_value(zone)
      ## set values to arrays
      arr_x_zones = np.append(arr_x_zones, sample_datetime)
      arr_y_zones = np.append(arr_y_zones, zone)
      arr_x_zones_seconds = np.append(arr_x_zones_seconds, time_seconds)
      arr_y_numzones = np.append(arr_y_numzones, zone_value)
  return arr_x_zones, arr_y_zones, arr_x_zones_seconds, arr_y_numzones

def read_v4_activity_samples_x_y_and_xsecs(month, day):
  ACTIVITIES_FILE_NAME="v4_activities.json"
  with open(f'../data-collection/data/2026-{month}-{day}/{ACTIVITIES_FILE_NAME}') as f:
      d = json.load(f)
      # print(d)
      arr_x = np.zeros((0)) # time values
      arr_y = np.zeros((0)) # met numerical values
      arr_x_seconds = np.zeros((0)) # time as day-seconds (seconds from the start of the day)
      arr2_y = np.zeros((0))

      # v4_activity_samples_obj = d[ACTIVITY_SAMPLES_KEY]
      # print("v4_activity_samples_obj = ", v4_activity_samples_obj)
      activity_days = d["activityDays"]
      first_activity_day = activity_days[0]
      activities_per_device = first_activity_day["activitiesPerDevice"] # just picking first device for now
      first_device_activity = activities_per_device[0]
      device_reference = first_device_activity["deviceReference"]
      print(f"Activity on day {month}-{day} from device: {device_reference}")
      activity_samples = first_device_activity["activitySamples"][0] # in array, only 1 value
      ## activitySamples object has sportInfos, activityInfos, inactivityInfos, stepSamples and metSamples
      ## here we are only interested in comparing v3 picked values to metSamples
      metSamples = activity_samples["metSamples"]
      metInterval = metSamples["interval"]
      metStartTime = metSamples["startTime"]
      print(f"getting metSamples for {month}-{day} starting at {metStartTime} with {metInterval} ms interval..")
      metValuesArray = metSamples["mets"]
      lenMetSamples = len(metValuesArray)
      print(f"found {lenMetSamples} met samples.. converting to timeline values (x and y)...")
      ## Converting mets to timeline x and y arrays
      startDateTime = datetime.strptime(f"{metStartTime}", "%H:%M:%S")
      startSeconds = sampletime_to_dayseconds(startDateTime)

      ## Testing - dayseconds to sampletime
      # test_value = 8*60*60+41*60+32
      # sampletime_1 = dayseconds_to_sampletime(test_value)
      # print(f"Testing dayseconds to sampletime, should be 8:41:32, was {sampletime_1}")
      # -> Testing dayseconds to sampletime, should be 8:41:32, was 1900-01-01 08:41:32

      metIntervalSeconds = metInterval/1000
      met_i=0
      lastSecondOfDay = 86400
      for metValue in metValuesArray:
        met_i+=1
        metSeconds = startSeconds+(met_i*metIntervalSeconds)
        if metSeconds >= lastSecondOfDay:
          continue # skip sample overflow over day
        metDateTime = datetime.strptime(f"{metStartTime}", "%H:%M:%S")
        metSampleTime = dayseconds_to_sampletime(metSeconds)
        arr_x = np.append(arr_x, metSampleTime)
        arr_y = np.append(arr_y, metValue)
        arr_x_seconds = np.append(arr_x_seconds, metSeconds)
  return arr_x, arr_y, arr_x_seconds #, arr2_y no need for second y-array at the moment.

def is_hhmm_timestamp(timestmp):
  if len(timestmp)!=5: return False
  if timestmp[2]!=':': return False
  split_tms = timestmp.split(":")
  if len(split_tms)!=2: return False
  if not split_tms[0].isnumeric(): return False
  if not split_tms[1].isnumeric(): return False
  hh = split_tms[0] 
  mm = split_tms[1]
  if int(hh)>23: return False 
  if int(mm)>59: return False 
  return True

def split_datestr_to_y_m_d_array(date_str):
  date_split = date_str.split("-")
  return date_split

def is_datestr_before_datestr(date_str1, date_str2):
  year1, month1, day1 = split_datestr_to_y_m_d_array(date_str1)
  year2, month2, day2 = split_datestr_to_y_m_d_array(date_str2)
  if year1 < year2:
    return True
  if year1==year2 and month1 < month2:
    return True
  if year1==year2 and month1==month2 and day1 < day2:
    return True
  return False



## Quick-tests for helpers
def quick_test_helpers():
  print("Running quick-tests for helpers.py...")
  assert(is_datestr_before_datestr("2025-05-05", "2026-05-05"))
  assert(not is_datestr_before_datestr("2025-05-05", "2025-05-05"))
  assert(is_datestr_before_datestr("2026-05-05", "2026-06-04"))
  assert(is_datestr_before_datestr("2026-05-30", "2026-06-01"))
  assert(is_datestr_before_datestr("2026-06-01", "2026-06-02"))
  assert(not is_datestr_before_datestr("2026-06-02", "2026-06-02"))
  assert(not is_datestr_before_datestr("2026-06-03", "2026-06-02"))
  assert(not is_datestr_before_datestr("2026-06-26", "2026-03-31"))
  ## Testing timestamp hhmm
  assert(is_hhmm_timestamp("10:00"))
  assert(is_hhmm_timestamp("10:01"))
  assert(is_hhmm_timestamp("13:59"))
  assert(is_hhmm_timestamp("23:59"))
  assert(is_hhmm_timestamp("00:00"))
  assert(not is_hhmm_timestamp("00:0"))
  assert(not is_hhmm_timestamp("1:00"))
  assert(not is_hhmm_timestamp("3:00"))
  assert(not is_hhmm_timestamp("13:60"))
  assert(not is_hhmm_timestamp("24:01"))
  assert(not is_hhmm_timestamp("24:00"))

  print("helpers.py quick-tests ok.")


## Test when loaded
quick_test_helpers()