from .constants import MONTHS


import calendar


def get_period_label(month, year):

    if month and year:
        return f"{calendar.month_name[month]} {year}"

    if month:
        return calendar.month_name[month]

    if year:
        return str(year)

    return "Todos os períodos"


def get_balance_status(balance):

    if balance > 0:
        return "positive"

    if balance < 0:
        return "negative"

    return "neutral"


def percentage(part, total):

    if total == 0:
        return 0

    return round((part / total) * 100, 2)