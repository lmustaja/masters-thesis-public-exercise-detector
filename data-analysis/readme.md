# Data-analysis


## Scripts

### Quick analysis - quick look for 1 day:
`show_date_chart.py` - combines all day data to single chart + quick-analysis

### Reformatting collected data to dataframes:

`update_dataframe.py` <date_str> - update dataframe for jupyter for given day.
Saved under path "dataframes/data_[year]-[month]-[day].feather"

Run in `data-analysis -folder` with (if using anaconda):
```bash
C:/anaconda/python.exe "c:/Users..your path../data-analysis/update_dataframe.py" 2026-05-05
```
Update labels
```bash
C:/anaconda/python.exe "c:/Users..your path../data-analysis/read_diary_labels.py"
```