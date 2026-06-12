## script for updating give date dataframe

# aim:
# to convert all that day .json datas to single dataframe for easier analysis via jupyter

# Required args:
# 1. date-string ("2026-05-05")
print("update_dataframe -script started.")

## IMPORTS
import sys
import pandas as pd
from helpers import read_hr_samples_x_y_and_xsecs
from helpers import get_steady_continuous_values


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
  ## TODO: At first, just doing with simple hr-samples only dataframe. add rest.
  # - check existing files
  ## raw hr_samples of given day
  raw_hr_x, raw_hr_y, raw_hr_x_secs = read_hr_samples_x_y_and_xsecs(month, day)
  hr_steady_x, hr_steady_y, hr_steady_secs = get_steady_continuous_values(raw_hr_x_secs, raw_hr_y, 10) # in x seconds interval
  # where values are
  # 1st - x - sample datetime
  # 2nd - y - sample values
  # 3rd - secs - sampletime in dayseconds (seconds since day start)
  # raw = interval is not constant - steady = more values, all datapoints exist - easier to plot and combine
  print("raw hr samples lenght = ", len(raw_hr_x))
  print("raw hr samples max value = ", max(raw_hr_y))
  print("steady hr samples lenght = ", len(hr_steady_secs))
  print("steady hr samples max value = ", max(hr_steady_y))

  ## SAVE steady values to Dataframe
  df_hr_only = pd.DataFrame({'hr': hr_steady_y, 'dsecs': hr_steady_secs})
  df_hr_only.head()
  print("df_hr_only.head = \n"+str(df_hr_only.head()))
  ## SAVE Dataframe to file as .feather





main()

## END
print("update_dataframe -script finished.")