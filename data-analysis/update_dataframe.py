## script for updating give date dataframe

# aim:
# to convert all that day .json datas to single dataframe for easier analysis via jupyter

# Required args:
# 1. date-string ("2026-05-05")
print("update_dataframe -script started.")

## IMPORTS
import sys
import pandas as pd
import os
import time
from datetime import datetime
from helpers import read_hr_samples_x_y_and_xsecs
from helpers import read_v4_activity_samples_x_y_and_xsecs
from helpers import get_steady_continuous_values
from helpers import dayseconds_to_fulldate_sampletime
from helpers import sampletime_to_dayseconds
from helpers import is_datestr_before_datestr
from helpers import split_datestr_to_y_m_d_array

start_ns = time.time_ns()

## ARGS (and arg sanitation)
if len(sys.argv)==0:
  print("ERROR: no date_str given. (NO ARGUMENTS GIVEN!)")
  exit()

arg1 = sys.argv[1]
print("arg1 = "+arg1)
if not arg1:
  print("date_str not provided! exiting..")
  exit() # 

if len(arg1)!=10:
  print("arg1 (date_str) len should be 10! was: "+str(len(arg1)))
  exit()

if arg1[4] != '-' or arg1[7] != '-':
  print("arg1 (date_str) format is incorrect! (dash places) was: "+str(arg1))
  exit()

def to_pd_time(date_str, time_str):
  # return pd.to_datetime(datetime.strptime(f"{time_str}", "%H:%M:%S"))
  return pd.to_datetime(f"{date_str}T{time_str}")

## For picking the data-string as array from exercise-samples -object (has sample_type, data, recording_rate)
def pick_data_array(exercise_samples):
  recording_rate = exercise_samples["recording_rate"]
  sample_type = exercise_samples["sample_type"]
  data_str = exercise_samples["data"]
  data = data_str.split(",")
  return data
  

## For picking sub-second (or over second) interval samples by second
def pick_scaled(samples, second_of_exercise, total_seconds):
  max_i = len(samples)-1
  pick_i = int((len(samples) / total_seconds)*second_of_exercise)
  return samples[pick_i]

## Once same date exercise found, this adds hrs from it to given dataframe
def add_exercise_hrs_to_dataframe(exercise, datafrm):
  print("adding exercise hrs to dataframe..")
  exer_start_date_str = exercise["start_time"][0:10] # '2026-06-26T20:08:50'
  exer_start_time = exercise["start_time"].split("T")[1] #'2026-06-26T20:08:50'
  raw_exer_duration = exercise["duration"] ## 'PT423.399S'
  exer_duration_fsecs = raw_exer_duration.split("T")[1].split("S")[0]
  # print("exercise duration seconds: ", exer_duration_fsecs)
  exer_duration_secs = int(float(exer_duration_fsecs))
  print("exercise duration int seconds: ", exer_duration_secs)
  print(f"exercise date_str: {exer_start_date_str}")
  print(f"exercise start time: {exer_start_time}")
  exercise_samples = exercise["samples"]
  hr_samples = []
  ## picking hr_samples from samples
  for e_samples in exercise_samples:
    if e_samples["sample_type"] == 0:
      print("e_samples = ", e_samples)
      print("e_samples.data len = ", len(e_samples["data"]))
      hr_samples = pick_data_array(e_samples)
      print("Picked hr_samples len: ",len(hr_samples))
  ## picking 1 sec scaled samples from detailed samples
  picked_hr_samples_by_second = []
  for sec in range(exer_duration_secs):
    picked_sample = pick_scaled(hr_samples, sec, exer_duration_secs)
    print("picked sample: ", picked_sample)
    picked_hr_samples_by_second.append(picked_sample)
  ## Lets pick sub-df of the exercise time
  pd_start_time = to_pd_time(date_str=exer_start_date_str, time_str=exer_start_time)
  start_datetime = datetime.strptime(f"{exer_start_time}", "%H:%M:%S")
  start_time_as_dayseconds = sampletime_to_dayseconds(start_datetime)
  end_time_as_dayseconds = start_time_as_dayseconds + exer_duration_secs
  year, month, day = split_datestr_to_y_m_d_array(exer_start_date_str)
  end_datetime = dayseconds_to_fulldate_sampletime(end_time_as_dayseconds, year, month, day)
  print("end_datetime: ", end_datetime)
  end_time = f"{end_datetime}".split(" ")[1]
  pd_end_time = to_pd_time(exer_start_date_str, end_time)
  sub_df = datafrm.loc[(datafrm['timestamp'] >= pd_start_time) & (datafrm['timestamp'] < pd_end_time)]
  print("sub_df head = ", sub_df.head())
  print("sub_df['timestamp'].values len: ", len(sub_df['timestamp'].values))
  ## The resulting 10-sec interval df is for the duration of recorded exercise
  ## lets replace those hr-values
  sub_df_timestamps = sub_df['timestamp'].values
  sub_df_dsecs = sub_df['dsecs'].values
  sub_df_hrs = sub_df['hr'].values
  max_pick_i = len(picked_hr_samples_by_second)-1
  for i in range(len(sub_df_dsecs)):
    before_hr_value = sub_df_hrs[i]
    current_sub_df_dsecs = sub_df_dsecs[i]
    hr_pick_i = int(current_sub_df_dsecs-start_time_as_dayseconds)
    print("hr_pick_i = ", hr_pick_i)
    assert(hr_pick_i>=0 and hr_pick_i<max_pick_i)
    replace_hr_value = picked_hr_samples_by_second[hr_pick_i]
    print(f"before hr value: {before_hr_value}. replacing with {replace_hr_value}")
    
    ## updating original dataframe with this timestamp with new value
    current_timestamp = sub_df_timestamps[i]
    datafrm.loc[datafrm['timestamp'] == current_timestamp, 'hr'] = float(replace_hr_value)
  ## ALTERNATIVE WAY: 
  # new_rows = pd.DataFrame([]) # create new rows as dataframe + concat to existing.
  # datafrm = pd.concat(datafrm, new_rows, ignore_index=True)


def add_recorded_exercises_hr_to_dataframe(datafrm, date_str):
  print(f"Checking if recorded exercises for date_str: {date_str}...")
  all_folder = os.path.join("..", "data-collection", "data", "all")
  files = os.listdir(all_folder)
  print("files in all/ folder: ", files)
  found_same_date_exercise = False
  for file_name in files:
    if file_name.startswith("exercises-"):
      file_date_str = file_name[10:10+10]
      print(f"Testing if date_str:{date_str} is before file_date_str:{file_date_str}")
      if is_datestr_before_datestr(date_str, file_date_str) and not found_same_date_exercise:
        print(f"file {file_name} might have this dates exercise.. opening..")
        ## == file date is either same or later == potentially has this date exercise
        # try:
        full_file_path = os.path.join("..", "data-collection", "data", "all", file_name)
        with open(full_file_path) as f:
          ldata = json.load(f)
          print(ldata)
          for exer in ldata:
            print(f"exercise start_time: {exer["start_time"]}")
            exer_start_date_str = exer["start_time"][0:10] # '2026-06-26T20:08:50'
            if exer_start_date_str == date_str:
              print("--SAME DATE EXERCISE FOUND! extracting hr data...")
              found_same_date_exercise = True
              add_exercise_hrs_to_dataframe(exer, datafrm)
        # except:
        #   print(f"ERROR: error loading {full_file_path}!!")
  print(f"--- adding recorded exercise hrs done. {'DID find same date exercise! ' if found_same_date_exercise else ''}---")
  
def get_exer_class(subtype):
  exer_class = 1.0
  if subtype == "light walking":
    exer_class = 0.8
  elif subtype == "light-moderate walking":
    exer_class = 1.0
  elif subtype == "moderate-high walking":
    exer_class = 1.2
  return exer_class

already_added_one_exercise=False
def add_exercise_column_to_df(df, exercise):
  global already_added_one_exercise
  print("-- Adding exercise to dataframe..")
  exer_start = to_pd_time(exercise["date"], exercise["start"]).time()
  exer_end = to_pd_time(exercise["date"], exercise["end"]).time()
  subtype = exercise["subtype"] # light walking, light-moderate walking, moderate-high walking
  exer_class = get_exer_class(subtype)
  empty_class = 0.0
  print("exercise_start = ", exer_start)
  print("exercise_end   = ", exer_end)
  print("detected class value = ", exer_class)
  ## insert column where timestamp matches between exer start - end
  if not already_added_one_exercise: # -> apply to full dataframe (adds 0-values too)
    df['exercise'] = df['timestamp'].dt.time.apply(
      lambda t: exer_class if exer_start <= t <= exer_end else empty_class
    )
  else: ## -> only update this exercise timespan
     only_this_exercise_timespan_mask = df["timestamp"].dt.time.between(exer_start, exer_end)
     df.loc[only_this_exercise_timespan_mask, "exercise"] = exer_class
  already_added_one_exercise = True


import json
def add_labels_to_dataframe(df, y, m, d): # dataframe, year, month, day
  ## read labels to obj
  labels_path = os.path.join(".", "objects", "exercise-labels.json")
  exercises = []
  try:
    with open(labels_path) as f:
      ldata = json.load(f)
      print(ldata)
      print("setting exercises array..")
      exercises = ldata["exercises"]
  except:
    print(f"ERROR: error loading {labels_path}!!")
  # print("exercises: ", exercises)
  print("Exercises:")
  today = f"{y}-{m}-{d}"
  exercise_labels_found = False
  for exer in exercises:
    print(exer)
    ## Pick only todays exercise(s) if found.
    print("today: ", today)
    print("exer date: ", exer["date"])
    if exer["date"] == today:
      if not exercise_labels_found:
        print("TODAY's exercise labels found! exercise:")
        print(exer)
        ## Adding exercise column to df
        add_exercise_column_to_df(df, exer)
      # else: just adding all - enough for our use-case
        # print("WARNING! found another exercise labels for today!! skipping..")
        # assert(False) # TODO: decide what to do in this case. ok for now.
  print("df after (trying) adding exercise column: ")
  print("df_hr_only.head = \n"+str(df.head()))


## MAIN

def main():
  print("running main()")
  date_str = ""+str(arg1)
  ## COLLECT DATA (differen jsons)
  print("collecting data for dataframe for day "+date_str)
  date_split = date_str.split('-')
  year = date_split[0]
  month = date_split[1]
  day = date_split[2]
  # TODO: - check existing files
  ## raw hr_samples of given day
  SELECTED_INTERVAL_SECONDS = 10
  raw_hr_x, raw_hr_y, raw_hr_x_secs = read_hr_samples_x_y_and_xsecs(month, day)
  hr_steady_x, hr_steady_y, hr_steady_secs = get_steady_continuous_values(raw_hr_x_secs, raw_hr_y, SELECTED_INTERVAL_SECONDS) # in x seconds interval
  # where values are
  # 1st - x - sample datetime
  # 2nd - y - sample values
  # 3rd - secs - sampletime in dayseconds (seconds since day start)
  # raw = interval is not constant - steady = more values, all datapoints exist - easier to plot and combine
  print("raw hr samples lenght = ", len(raw_hr_x))
  print("raw hr samples max value = ", max(raw_hr_y))
  print("steady hr samples lenght = ", len(hr_steady_secs))
  print("steady hr samples max value = ", max(hr_steady_y))

  ## Now, doing same for v4_mets data, adding it to same dataframe
  raw_v4m_x, raw_v4m_y, raw_v4m_x_secs = read_v4_activity_samples_x_y_and_xsecs(month, day)
  ## NOTE! IMPORTANT! Must use same interval-seconds as for hr samples! (otherwise additional matching would be needed)
  v4m_steady_x, v4m_steady_y, v4m_steady_secs = get_steady_continuous_values(raw_v4m_x_secs, raw_v4m_y, SELECTED_INTERVAL_SECONDS) # in x seconds interval
  to_fulldate_times = lambda x : dayseconds_to_fulldate_sampletime(x, year, month, day)
  full_timestamps = [to_fulldate_times(x_secs) for x_secs in v4m_steady_secs]
  ## SAVE steady values to Dataframe
  datafram = pd.DataFrame({'hr': hr_steady_y, 'v4_met': v4m_steady_y, 'timestamp': full_timestamps, 'dsecs': hr_steady_secs})
  datafram.head()
  print("df_hr_only.head = \n"+str(datafram.head()))
  ## UPDATE hrs from recorded training too (because excluded from continuous-heartrate when recording (at least in M3))
  print("Checking and adding recorded exercise hrs to df...") 
  add_recorded_exercises_hr_to_dataframe(datafram, date_str)

  ## Let's read existing exercise-labels.json and add those to dataframe aswell.
  add_labels_to_dataframe(datafram, year, month, day)

  ## print out the exercise columns:
  print("-- PRINTING DATAFRAME EXERCISE TIMES -- ")
  print(datafram.loc[datafram["exercise"] > 0.5, "timestamp"])

  ## SAVE Dataframe to file as .feather
  foldername="dataframes"
  dataframe_filepath = f"{foldername}/data_{year}-{month}-{day}.feather"
  if not os.path.exists(foldername):
    os.makedirs(foldername)
  datafram.to_feather(dataframe_filepath)


# execute main-function
main()

end_ns = time.time_ns()
took_time_sec = (end_ns-start_ns)/1000_000_000.0
## END
print(f"update_dataframe -script finished. took {took_time_sec:.2f} seconds, (date: {arg1})")