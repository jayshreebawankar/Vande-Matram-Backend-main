function generateDateAfterSomeDays(fromDate, day=1) {
    // Get the current date in milliseconds.
    const date = new Date(fromDate)
    const currentDateInMilliseconds = date.getTime();

    // Add 15 days to the current date in milliseconds.
    const dateTimeAfterSomeDaysInMilliseconds = currentDateInMilliseconds + (Number(day) * 24 * 60 * 60 * 1000);

    // Create a new Date object from the milliseconds after provided days.
    const dateAfterSomeDay = new Date(dateTimeAfterSomeDaysInMilliseconds);

    // Return the date after some date days.
    return dateAfterSomeDay;
}

module.exports=generateDateAfterSomeDays