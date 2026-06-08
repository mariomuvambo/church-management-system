from datetime import date, timedelta

def get_date_range(request):
    period = request.query_params.get("period")

    today = date.today()

    if period == "week":
        start = today - timedelta(days=7)
    elif period == "month":
        start = today.replace(day=1)
    elif period == "year":
        start = today.replace(month=1, day=1)
    else:
        start = None

    return start, today