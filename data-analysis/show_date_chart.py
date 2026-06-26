from helpers import read_hr_samples_x_y_and_xsecs
from helpers import read_activity_samples_x_y_and_xsecs
from helpers import read_v4_activity_samples_x_y_and_xsecs
from helpers import read_activity_zonesamples_x_y_and_xsecs
from helpers import get_steady_interpolated_values
from helpers import get_rolling_avg_array
from helpers import sampletime_to_dayseconds
from helpers import get_derivative_of_values
import matplotlib.pyplot as plt
from matplotlib.dates import HOURLY, AutoDateFormatter, AutoDateLocator, ConciseDateFormatter, num2date
from datetime import datetime



### Script for showing all data combined in same chart
# for starters, just hr and activity data, scaled to fit same chart


def show_one_date_samples_chart(month, day):
  ## raw hr_samples of given day
  raw_hr_x, raw_hr_y, raw_hr_x_secs = read_hr_samples_x_y_and_xsecs(month, day)
  print("hr samples lenght = ", len(raw_hr_x))
  print("hr samples max value = ", max(raw_hr_y))
  ## read activity samples of same day
  raw_act_x, raw_act_y, raw_act_x_secs, act_cumul_steps = read_activity_samples_x_y_and_xsecs(month, day)
  
  # get steady 5min interval hr values by interpolating
  hr_x_5min, hr_y_5min, hr_x_5min_secs = get_steady_interpolated_values(raw_hr_x_secs, raw_hr_y, 5)
  hr_y_60min_ravg = get_rolling_avg_array(hr_y_5min, 12)

  ## get derivative values interpolated
  derivative_hr_y = get_derivative_of_values(raw_hr_y)
  hr_deriv_x_1min, hr_deriv_y_1min, _hr_deriv_x_1min_secs = get_steady_interpolated_values(raw_hr_x_secs, derivative_hr_y, 1)
  scaler_deriv = lambda x : (x*2.0)+50.0
  hr_deriv_y_1min_scaled = [scaler_deriv(y) for y in hr_deriv_y_1min]

  ## scale y values to better fit with hr-data in same chart
  azones_x, azones_y, azones_x_secs, azones_y_num = read_activity_zonesamples_x_y_and_xsecs(month, day)
  ## Using numeric zones to display in same graph, scaled by x40 (0-160)
  azones_x_5min, azones_y_5min, _unusedsteadyxsecs = get_steady_interpolated_values(azones_x_secs, azones_y_num, 5)
  azones_y_120min_ravg = get_rolling_avg_array(azones_y_5min, 24)
  scaler = lambda x : x*50.0
  azones_y_scaled = [scaler(y) for y in azones_y_num]
  azones_y_5m_scaled = [scaler(y) for y in azones_y_5min]

  scaler2 = lambda x : x*50.0
  azones_y_120min_ravg_scaled = [scaler2(y) for y in azones_y_120min_ravg] 
  # scaled_act_y = [scaler(y) for y in raw_act_y]

  ## Let's put the v4 extracted values to same chart for comparison.
  raw_v4_act_x, raw_v4_act_y, raw_v4_act_x_secs = read_v4_activity_samples_x_y_and_xsecs(month, day)

  # 5 min - interpolated - met samples from v4
  v4_mets_x_5min, v4_mets_y_5min, _unused = get_steady_interpolated_values(raw_v4_act_x_secs, raw_v4_act_y, 5)
  # scaled to with same y-scaler to compare
  v4_mets_y_5m_scaled = [scaler(y) for y in v4_mets_y_5min]
  v4_mets_y_raw_scaled = [scaler(y) for y in raw_v4_act_y]

  ## get derivative for v4_mets
  deriv_v4_mets_y = get_derivative_of_values(raw_v4_act_y)
  deriv_v4_mets_x_1min, deriv_v4_mets_y_1min, _unused = get_steady_interpolated_values(raw_v4_act_x_secs, deriv_v4_mets_y, 1)
  scaler_deriv_v4mets = lambda x : (x*20.0)+50.0
  deriv_v4_mets_y_1min_scaled = [scaler_deriv_v4mets(y) for y in deriv_v4_mets_y_1min]

  ## Quick automatic analysis -
  # - print out when BOTH hr and activityzone average value exceeds certain threshold
  hr_exceeded = False
  act_scaled_exceeded = False
  HR_THRESHOLD=100
  HR_OFF_THRESHOLD=70
  ACT_SCALED_THRESHOLD=90
  ACT_SCALED_OFF_THRESHOLD=70
  prev_high_activity_time_seconds=0
  high_activity_start_seconds=0
  high_activity_start_time=""
  high_activity_end_seconds=0
  high_activity_end_time=""
  hact_times=[]
  print("--- QUICK ANALYSIS --- ")
  for i in range(len(hr_y_60min_ravg)):
    hr_60min_ravg = hr_y_60min_ravg[i]
    scaled_zone_120min_ravg = azones_y_120min_ravg_scaled[i]
    time_at_i = hr_x_5min[i]
    if hr_60min_ravg>=HR_THRESHOLD:
      if not hr_exceeded:
        hr_exceeded = True
        print("HR EXCEEDED AT ", time_at_i, " with value ", hr_60min_ravg)
    elif hr_60min_ravg<HR_OFF_THRESHOLD:
      if hr_exceeded:
        hr_exceeded=False
        print("HR under threshold AT ", time_at_i, " with value ", hr_60min_ravg)

    if scaled_zone_120min_ravg>=ACT_SCALED_THRESHOLD:
      if not act_scaled_exceeded:
        act_scaled_exceeded = True
        print("ACTIVITY EXCEEDED AT ", time_at_i, " with ravg-value ", scaled_zone_120min_ravg)
    elif scaled_zone_120min_ravg<ACT_SCALED_OFF_THRESHOLD:
      if act_scaled_exceeded:
        act_scaled_exceeded = False
        print("ACTIVITY under threshold AT ", time_at_i, " with ravg-value ", scaled_zone_120min_ravg)
    # if both over threshold, probably exercise activity potential?
    if act_scaled_exceeded and hr_exceeded:
      time_seconds = sampletime_to_dayseconds(time_at_i)
      if high_activity_start_seconds==0:
        high_activity_start_seconds=time_seconds
        high_activity_start_time = time_at_i
        prev_high_activity_time_seconds = time_seconds # first prev val
        print("- BOTH HR and ACTIVITY THRESHOLDS EXCEECDED!! at ", time_at_i)
      if prev_high_activity_time_seconds>=time_seconds-599:
        high_activity_end_seconds = time_seconds
        high_activity_end_time = time_at_i
        hact_times.append(time_at_i)
      else:
        print("-- no longer continuous high-activity, over 10min break - at ", time_at_i)
      prev_high_activity_time_seconds=time_seconds
  # print the end result of detected high-activity
  print("--- End of analysis --- Results:")
  if (high_activity_start_seconds != 0 and high_activity_end_seconds != 0):
    print("High-activity started at ", high_activity_start_time)
    print("High-activity ended   at ", high_activity_end_time)
    print("High-activity duration  :", high_activity_end_time-high_activity_start_time)
  else:
    print("No high-activity detected.")
  
  ## TESTING - just plot as is to same chart
  fig, axs = plt.subplots(1,1, figsize=(10,6))
  # axs.xaxis.tick_params(which="major", width=1.00, length=5)
  # axs.xaxis.set_major_locator(ticker.MaxNLocator(3))
  # axs.xaxis.set_major_formatter(ticker.FuncFormatter(my_func_formatter))
  locator = AutoDateLocator()
  locator.intervald[HOURLY] = [1]  # only show every 1 hours
  axs.xaxis.set_major_locator(locator)
  my_formats=['%Y', '%b', '%d', '%H', '%H:%M', '%S.%f'] ## just %H for more concise format
  formatter = ConciseDateFormatter(locator, formats=my_formats)
  axs.grid(True)

  ## Trimming to show only part of the graph (for zoomed in view)


  axs.xaxis.set_major_formatter(formatter)
  # axs.plot(raw_hr_x, raw_hr_y)
  # axs.plot(raw_act_x, scaled_act_y)
  # axs.plot(azones_x, azones_y_scaled)
  # axs.plot(azones_x_5min, azones_y_5m_scaled, label="azones_5m_scaled")
  axs.plot(azones_x, azones_y_scaled, label="azones_raw_scaled")
  axs.plot(raw_v4_act_x, v4_mets_y_raw_scaled, label="v4_mets_raw_scaled", color="#F006")
  # axs.plot(v4_mets_x_5min, v4_mets_y_5m_scaled, label="v4_mets_5m_scaled")
  axs.plot(azones_x_5min, azones_y_120min_ravg_scaled, label="activity_sc_120min_ravg")
  axs.plot(deriv_v4_mets_x_1min, deriv_v4_mets_y_1min_scaled, label="v4_mets_deriv_1min")
  
  ## HRs last for better visibility
  axs.plot(hr_x_5min, hr_y_5min, label="hr")
  axs.plot(hr_deriv_x_1min, hr_deriv_y_1min_scaled, label="hr_deriv_1min")
  axs.plot(hr_x_5min, hr_y_60min_ravg, label="hr_60min_ravg")
  axs.legend()

  # plt.plot(raw_act_x, raw_act_y, scalex=True, scaley=50)
  plt.ylim(bottom=0,top=280)
  ## Add some marker v-lines for known interesting locations
  if len(hact_times)>0:
    plt.axvline(x=high_activity_start_time, color='#00f6', label="high_act-START")
    plt.axvline(x=high_activity_end_time, color='#f006', label="high_act-END")
    plt.legend() # to update v-lines to legend
    for htime in hact_times:
      plt.axvline(x=htime, color='#ff03', label="high_activity")
  
  ## add some custom markers (labels or other notable points in time)
  ## walk START
  # plt.axvline(x=datetime.strptime(f"19:24:00", "%H:%M:%S"), 
              # color='#7717', label="custom1 - 19:20") # yellow
  # plt.axvline(x=datetime.strptime(f"19:24:00", "%H:%M:%S"), color='#0747', label="walk start") # green
  # plt.axvline(x=datetime.strptime(f"19:28:00", "%H:%M:%S"), color='#0747', label="walk start") # green
  ## walk END
  # plt.axvline(x=datetime.strptime(f"19:43:00", "%H:%M:%S"), color='#7007', label="walk end") # red
  # plt.axvline(x=datetime.strptime(f"19:47:00", "%H:%M:%S"), color='#7007', label="sitting") # red
  # plt.axvline(x=datetime.strptime(f"19:50:00", "%H:%M:%S"), color='#7007', label="hr lowered") # red
  # plt.axvline(x=datetime.strptime(f"19:48:00", "%H:%M:%S"), color='#7007', label="walk end") # red
  # plt.axvline(x=datetime.strptime(f"19:50:00", "%H:%M:%S"), 
              # color='#7717', label="custom2 - 19:50") # yellow
  ## may 3rd day light evening walk:
  plt.axvline(x=datetime.strptime(f"19:46:00", "%H:%M:%S"), color='#7007', label="walk start") # red
  plt.axvline(x=datetime.strptime(f"19:49:00", "%H:%M:%S"), color='#7007', label="start +3") # red
  plt.axvline(x=datetime.strptime(f"20:05:00", "%H:%M:%S"), color='#7007', label="walk end") # red
  plt.axvline(x=datetime.strptime(f"20:08:00", "%H:%M:%S"), color='#7007', label="end +3") # red
  
  plt.legend() # updating custom lines to legend
  ## limit to selected hours
  # plt.xlim(left=datetime.strptime(f"19:40:00", "%H:%M:%S"),
  #          right=datetime.strptime(f"20:40:00", "%H:%M:%S"))
  ## final show command
  plt.show()

## parameters: month, day
## 14th of April - moderate-high level walking, 1.4km
## 3rd of May - light level walking, 1.0km - around neighbourhood at 19:02
show_one_date_samples_chart("06", "06")