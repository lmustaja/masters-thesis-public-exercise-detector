## script for reading diarys and detecting labels from there

print("read_diary_labels -script started.")

## IMPORTS
import sys
import pandas as pd
import os
import json
from helpers import read_hr_samples_x_y_and_xsecs
from helpers import read_v4_activity_samples_x_y_and_xsecs
from helpers import get_steady_continuous_values
from helpers import dayseconds_to_fulldate_sampletime

HOUR_LOG_TYPES=["RES::", "DCS::", "PLN::", "COD::", "WRI::", "EVA::", "OTH::"]
def is_hour_log_line(line):
  for prefix in HOUR_LOG_TYPES:
    if prefix in line:
      return True
  return False

def get_sub_type(indic):
  if indic=="WALK_1":
    return "light walking"
  if indic=="WALK_2":
    return "light-moderate walking"
  if indic=="WALK_3":
    return "moderate-high walking"

WALK_START=["WALK_1", "WALK_2", "WALK_3"]
WALK_END=["WALK_0"]
current_exercise_i=0
def insert_exercise_labels(desc_str, time, exers):
  global current_exercise_i
  exer_key = "walking_"+str(current_exercise_i)
  for ws in WALK_START:
    if ws in desc_str:
      ## using growing numbering to separate same date exercises
      exers[exer_key] = {
        "start": f"{time}",
        "end": "",
        "subtype": get_sub_type(ws) 
      }
  for we in WALK_END:
    if we in desc_str:
      exers[exer_key]["end"] = f"{time}"
      current_exercise_i+=1 ## once walk ended, next marked is +1 index


ALL_EXERCISES = []
def parse_lines_data(lines_of_one_file, file_name):
  print(f"parsing lines of file: '{file_name}'")
  date_str = file_name[0:10]
  exercise_i = -1 # running exercise id, 0 = first, 1 = if second exercise labeled in day
  exercises = {} # example: { walking: {start: "16:10", end: "16:40", day: "2026-05-05"}}
  for line in lines_of_one_file:
    line_str = f"{line}"
    if is_hour_log_line(line):
      splitted = line.split(":: ")
      desc = splitted[0]
      hours = splitted[-1]
      if ' ' in hours:
        hours = hours.split(" ")[0].replace(",", "")
      hours_type = f"{desc}"[-3::] # RES, DCS, PLN, COD,..
      # print("there is hourlog in line: ",line.rstrip())
      # print("hours: ",hours, " of type ", hours_type)
      float_hours = float(hours)
      total_hours_per_type[hours_type] = total_hours_per_type[hours_type]+float_hours
    else: # some other line
      linestart = line_str[:7]
      # print("linestart = ", linestart)
      if len(linestart)>5:
        if linestart[2]==':':
          # print("is probably hour marking line: ",line_str)
          timestamps = pick_timestamps(line_str)
          print("timestamps detected: ",timestamps)
          if len(timestamps)==1: # SINGLE TIMESTAMP
            # print("ONE TIME: ",timestamps[0])
            first_dash_i = line_str.find('-')
            description = line_str[first_dash_i+2:]
            print("DESCRIPTION : ", description)
            # if description contains exercise indicators, mark as exercise label
            time = timestamps[0]
            insert_exercise_labels(description, time, exercises)
            # print("detected exercises = ", exercises)

          if len(timestamps)==2: # TIME BETWEEN
            print("TWO TIMESTAMPS: ",timestamps)
          if len(timestamps)>2:
            print("ERROR!: too many timestamps found!")
            assert(False)
  ## Finally
  if len(exercises)>0:
    print("DETECTED EXERCISES: ",exercises)
    for exer in exercises:
      ## Add date info
      exercises[exer]["date"] = date_str
      ALL_EXERCISES.append(exercises[exer])



def pick_timestamps(str):
  timestamps = []
  prev_is_colon = False
  prev_is_digit = False
  i = -1
  len_str = len(str)
  for char in str:
    i+=1
    is_colon = char == ':'
    is_digit = char.isdigit()
    ## if is colon, and last 2 are digits, then its a timestamp
    if is_colon and len_str>i+2:
      before_colon = str[i-2:i]
      after_colon = str[i+1:i+3]
      # print("before colon = ", before_colon)
      # print("after colon = ", after_colon)
      if before_colon.isdigit() and after_colon.isdigit():
        # print("IT IS A TIMESTAMP!")
        timestamps.append(f"{before_colon}:{after_colon}")
  return timestamps

total_hours_per_type = {
  "RES": 0.0,
  "DCS": 0.0,
  "PLN": 0.0,
  "COD": 0.0,
  "WRI": 0.0,
  "EVA": 0.0,
  "OTH": 0.0
}

## MAIN

def main():
  print("running main()")
  ## read all available files in diary/ folder
  diaries_path = os.path.realpath("../diary")
  diary_dir_content = os.listdir(diaries_path)
  print(diary_dir_content)
  for file in diary_dir_content:
    if len(file)==10+3 and file.endswith(".md"): # date_str + .md
      print("diary file: ",file)
      with open(f"{diaries_path}/{file}") as fcont:
        lines = fcont.readlines()
        parse_lines_data(lines, file)
        # print("lines: ", lines)

    else:
      print("WARN: file is not diary-file: ", file)
    
  ## Finally
  # printing all hours
  print("\nTotal hours per category: \n",total_hours_per_type)
  total_hours = 0.0
  for cat in total_hours_per_type:
    hours = total_hours_per_type[cat]
    total_hours+=hours
    print("Hours of category: ",cat,":",hours)
  print("total_hours = ", total_hours)
  print("total 'work days' (7.5h)", f"{(total_hours/7.5):.1f}")
  ## print all found exercises
  print("ALL_EXERCISES:")
  for exer in ALL_EXERCISES:
    print(exer)
  print(f"Found {len(ALL_EXERCISES)} exercises labeled in diaries.")
  ## For now, saving found exercise-labels as json to file
  data = {
    "exercises": ALL_EXERCISES
    }
  if not os.path.exists("./objects"):
    os.makedirs("./objects")
  labels_filepath = os.path.join(".", "objects", "exercise-labels.json")
  with open(labels_filepath, 'w') as f:
    json.dump(data, f)

# execute main-function
main()

## END
print("\nread_diary_labels -script finished.")