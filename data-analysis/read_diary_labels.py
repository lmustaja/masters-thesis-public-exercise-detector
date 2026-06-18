## script for reading diarys and detecting labels from there

print("read_diary_labels -script started.")

## IMPORTS
import sys
import pandas as pd
import os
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

def parse_lines_data(lines_of_one_file, file_name):
  print(f"parsing lines of file: '{file_name}'")
  for line in lines_of_one_file:
    if is_hour_log_line(line):
      splitted = line.split(":: ")
      desc = splitted[0]
      hours = splitted[-1]
      if ' ' in hours:
        hours = hours.split(" ")[0].replace(",", "")
      hours_type = f"{desc}"[-3::] # RES, DCS, PLN, COD,..
      print("there is hourlog in line: ",line.rstrip())
      print("hours: ",hours, " of type ", hours_type)
      float_hours = float(hours)
      total_hours_per_type[hours_type] = total_hours_per_type[hours_type]+float_hours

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

# execute main-function
main()

## END
print("\nread_diary_labels -script finished.")