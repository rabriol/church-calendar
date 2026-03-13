# Fundraiser Events Setup Guide

## Overview
Fundraiser events display a progress bar showing donation progress toward a goal, with a donate button linking to your donation page.

## Google Sheets Setup

### Step 1: Add Columns to Your Events Sheet

| Column Name | Type | Required | Description | Example |
|------------|------|----------|-------------|---------|
| `fundraiser_data_sheet_id` | Text | Yes | Google Sheet ID for fundraiser data | 1ABC...xyz |
| `fundraiser_data_gid` | Text | Optional | Tab ID (gid) for this fundraiser | 0 |
| `recurrence_rule` | Text | Optional | For recurring fundraisers | FREQ=MONTHLY;BYMONTHDAY=1 |

**Note:** If you have multiple fundraisers, use different tabs in the same Google Sheet. Each tab has a unique `gid`.

### Step 2: Create Your Fundraiser Data Sheet

Create a **new Google Sheet** with these columns:

| Column Name | Type | Required | Description | Example |
|------------|------|----------|-------------|---------|
| `month` | Text | Yes | Month in MM/YYYY format | 03/2026 |
| `goal` | Number | Yes | Target amount in USD | 50000 |
| `current` | Number | Yes | Current amount raised in USD | 32500 |
| `deadline` | Date | No | Fundraising deadline | 6/30/2026 |
| `donate_url` | Text | Yes | Link to donation page | https://donate.example.com |
| `donate_button_text` | Text | No | Custom button text | Support Our Building Fund |

**Example fundraiser data sheet:**

| month | goal | current | deadline | donate_url | donate_button_text |
|-------|------|---------|----------|-----------|-------------------|
| 01/2026 | 50000 | 12500 | 6/30/2026 | https://example.com/donate | Support Our Building Fund |
| 02/2026 | 50000 | 25000 | 6/30/2026 | https://example.com/donate | Support Our Building Fund |
| 03/2026 | 50000 | 32500 | 6/30/2026 | https://example.com/donate | Support Our Building Fund |

**Important Notes:**
- All amounts are displayed in USD ($)
- For **one-time fundraisers**: Add just one row with the event's date month (e.g., `03/2026`)
- For **monthly recurring**: Add a row for each month you want to display fundraiser data
- If no data exists for a month, the fundraiser won't show

### Step 3: Get Your Fundraiser Data Sheet ID and GID

1. Create a new Google Sheet for your fundraiser data
2. Create tabs for each fundraiser (e.g., "Building Fund", "Mission Trip", "General Fund")
3. Set up the columns in each tab as shown above (month, goal, current, etc.)
4. Make the sheet publicly viewable: **Share → Anyone with the link → Viewer**
5. Copy the **Sheet ID** from the URL:
   ```
   https://docs.google.com/spreadsheets/d/1ABC123xyz456/edit
                                        ^^^^^^^^^^^^^^^^
                                        This is your Sheet ID
   ```
6. To get the **GID** (Tab ID), click on the tab you want to use and look at the URL:
   ```
   https://docs.google.com/spreadsheets/d/1ABC123xyz456/edit#gid=987654321
                                                               ^^^^^^^^^
                                                               This is the GID
   ```
   - First tab (default) is usually `gid=0`
   - Each additional tab has a unique gid number

7. Add to your Events sheet:
   - `fundraiser_data_sheet_id`: The Sheet ID (same for all fundraisers)
   - `fundraiser_data_gid`: The specific tab's GID (different for each fundraiser)

## Example Events

### Example 1: One-Time Fundraiser
Perfect for a single campaign:

**In your Events sheet:**
```
title: Mission Trip Fundraiser
description: Help send our youth team to serve in Haiti
start_date: 3/1/2026
fundraiser_data_sheet_id: 1ABC123...xyz
```

**In your fundraiser data sheet (ID: 1ABC123...xyz):**
| month | goal | current | deadline | donate_url | donate_button_text |
|-------|------|---------|----------|-----------|-------------------|
| 03/2026 | 15000 | 8200 | 6/15/2026 | https://example.com/donate | Support Our Mission |

### Example 2: Monthly Recurring Fundraiser
Perfect for ongoing campaigns where goals and progress change each month:

**In your Events sheet:**
```
title: Monthly Building Fund Update
description: Help us build our new community center
start_date: 1/1/2026
recurrence_rule: FREQ=MONTHLY;BYMONTHDAY=1
fundraiser_data_sheet_id: 1ABC123...xyz
```

**In your fundraiser data sheet (ID: 1ABC123...xyz):**
| month | goal | current | deadline | donate_url | donate_button_text |
|-------|------|---------|----------|-----------|-------------------|
| 01/2026 | 50000 | 12500 | 6/30/2026 | https://example.com/donate | Support Our Building Fund |
| 02/2026 | 50000 | 25000 | 6/30/2026 | https://example.com/donate | Support Our Building Fund |
| 03/2026 | 50000 | 32500 | 6/30/2026 | https://example.com/donate | Support Our Building Fund |

The system automatically looks up the current month and displays the corresponding data!

All amounts are displayed in **USD ($)** automatically!

## Features

### Progress Bar
- **Color-coded** based on progress:
  - Red (0-24%)
  - Orange (25-49%)
  - Yellow (50-74%)
  - Blue (75-99%)
  - Green (100%+)

### Compact View (Collapsed Card)
- Progress bar with percentage
- Current amount / Goal amount
- Days remaining countdown

### Expanded View
- Large progress display
- Current vs Goal comparison
- Amount remaining
- Days remaining countdown
- Prominent donate button

### Multi-language Support
All labels are translated:
- **Portuguese**: Meta, Arrecadado, Doar
- **English**: Goal, Raised, Donate
- **Spanish**: Meta, Recaudado, Donar
- **Romanian**: Obiectiv, Strâns, Donează

## Updating Progress

To update the current amount raised:
1. Open your **fundraiser data sheet**
2. Find the row for the current month (e.g., `03/2026`)
3. Update the `current` value
4. Save the sheet
5. Refresh the calendar page

The progress bar will automatically update!

## Tips

1. **Keep it updated**: Update `fundraiser_current` regularly to show progress
2. **Set realistic goals**: Break large campaigns into smaller milestones
3. **Add deadlines**: Creates urgency and encourages donations
4. **Use clear descriptions**: Explain what the funds will be used for
5. **Test the donate link**: Make sure it works before publishing

## More Examples

### Church Building Fund (One-time)
**Events sheet:**
```
title: Building Fund Campaign
start_date: 3/1/2026
fundraiser_data_sheet_id: YOUR_SHEET_ID
```

**Fundraiser data sheet:**
| month | goal | current | deadline | donate_url |
|-------|------|---------|----------|-----------|
| 03/2026 | 100000 | 45000 | 12/31/2026 | https://church.org/donate/building |

### Mission Trip (One-time)
**Events sheet:**
```
title: Haiti Mission Trip 2026
start_date: 6/1/2026
fundraiser_data_sheet_id: YOUR_SHEET_ID
```

**Fundraiser data sheet:**
| month | goal | current | deadline | donate_url | donate_button_text |
|-------|------|---------|----------|-----------|-------------------|
| 06/2026 | 15000 | 8200 | 6/15/2026 | https://church.org/donate | Support Our Mission Team |

### Monthly General Fund (Recurring with Monthly Data)
**Events sheet:**
```
title: Monthly General Fund
start_date: 1/1/2026
recurrence_rule: FREQ=MONTHLY;BYMONTHDAY=1
fundraiser_data_sheet_id: YOUR_SHEET_ID_HERE
```

**Fundraiser data sheet:**
| month | goal | current | donate_url | donate_button_text |
|-------|------|---------|-----------|-------------------|
| 01/2026 | 5000 | 3750 | https://church.org/donate | Give Monthly |
| 02/2026 | 5000 | 4200 | https://church.org/donate | Give Monthly |
| 03/2026 | 6000 | 5100 | https://church.org/donate | Give Monthly |

## Integration with Donation Platforms

Compatible with:
- **PayPal**: Use PayPal donation link
- **Stripe**: Use Stripe payment link
- **GoFundMe**: Direct link to campaign
- **Give Lively**: Church donation page
- **Tithe.ly**: Direct giving link
- **Custom Platform**: Any URL that accepts donations

## Troubleshooting

### Progress bar not showing
- Check that both `fundraiser_goal` and `fundraiser_current` have values
- Verify the columns are spelled correctly
- Make sure values are numbers (not text)

### Donate button not working
- Verify the `donate_url` is a valid URL
- Test the link in a browser
- Make sure it starts with `http://` or `https://`

---

## Advanced Usage

### Multiple Fundraisers in the Same Sheet

You can manage multiple fundraisers using **tabs** in the same Google Sheet:

**Fundraiser Data Sheet Structure:**
- Tab 1 "Building Fund" (gid=0)
- Tab 2 "Mission Trip" (gid=123456)
- Tab 3 "General Fund" (gid=789012)

Each tab contains the same columns (month, goal, current, etc.) but tracks a different fundraiser.

**Example Events Sheet:**
| title | start_date | fundraiser_data_sheet_id | fundraiser_data_gid | recurrence_rule |
|-------|-----------|-------------------------|-------------------|-----------------|
| Building Fund | 1/1/2026 | 1ABC123xyz | 0 | FREQ=MONTHLY;BYMONTHDAY=1 |
| Mission Trip | 5/1/2026 | 1ABC123xyz | 123456 | |
| General Fund | 1/1/2026 | 1ABC123xyz | 789012 | FREQ=MONTHLY;BYMONTHDAY=1 |

All three fundraisers share the same Sheet ID but use different tabs (gids)!

### Milestone Tracking
Update the description to celebrate milestones:
- "We reached 50%! Thank you!"
- "Just $2,000 away from our goal!"
- "Goal reached! Extra funds go to..."

### Combined with Other Features
Fundraiser events can also have:
- Registration buttons
- YouTube livestream links
- Zoom meeting links
- Program schedules
- HTML descriptions

---

**Need Help?** Check the main README.md or create an issue on GitHub.
