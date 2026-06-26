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
from helpers import read_hr_samples_x_y_and_xsecs
from helpers import read_v4_activity_samples_x_y_and_xsecs
from helpers import get_steady_continuous_values
from helpers import dayseconds_to_fulldate_sampletime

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

def get_exer_class(subtype):
  exer_class = 1.0
  if subtype == "light walking":
    exer_class = 0.8
  elif subtype == "light-moderate walking":
    exer_class = 1.0
  elif subtype == "moderate-high walking":
    exer_class = 1.2
  return exer_class

def add_exercise_column_to_df(df, exercise):
  exer_start = to_pd_time(exercise["date"], exercise["start"]).time()
  exer_end = to_pd_time(exercise["date"], exercise["end"]).time()
  subtype = exercise["subtype"] # light walking, light-moderate walking, moderate-high walking
  exer_class = get_exer_class(subtype)
  empty_class = 0.0
  print("exercise_start = ", exer_start)
  print("exercise_end   = ", exer_end)
  ## insert column where timestamp matches between exer start - end
  df['exercise'] = df['timestamp'].dt.time.apply(
    lambda t: exer_class if exer_start <= t <= exer_end else empty_class
  )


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
    ## Pick only todays exercise if found.
    print("today: ", today)
    print("exer date: ", exer["date"])
    if exer["date"] == today:
      if not exercise_labels_found:
        print("TODAY's exercise labels found (first time):")
        print(exer)
        ## Adding exercise column to df
        add_exercise_column_to_df(df, exer)
      else:
        print("WARNING! found another exercise labels for today!! skipping..")
        assert(False) # TODO: decide what to do in this case. ok for now.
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

  ## Let's read existing exercise-labels.json and add those to dataframe aswell.
  add_labels_to_dataframe(datafram, year, month, day)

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