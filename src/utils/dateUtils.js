exports.getDayName = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { weekday: "long" });
};

exports.isSunday = (dateStr) => {
  return new Date(dateStr).getDay() === 0;
};
