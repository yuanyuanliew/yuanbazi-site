(function (root) {
 const stems = '甲乙丙丁戊己庚辛壬癸';
 const branches = '子丑寅卯辰巳午未申酉戌亥';
 const elements = '木木火火土土金金水水';
 function calculate(Solar,date,time,offset) {
  const [year,month,day] = date.split('-').map(Number);
  const [hour,minute] = time ? time.split(':').map(Number) : [0,0];
  const localDay = Solar.fromYmdHms(year,month,day,0,0,0);
  const dayPillar = localDay.getLunar().getDayInGanZhiExact2();
  function solarPillars(h,m,s) {
   const calendar = new Date(Date.UTC(year,month-1,day,h,m + 480 - offset,s));
   const lunar = Solar.fromYmdHms(calendar.getUTCFullYear(),calendar.getUTCMonth()+1,calendar.getUTCDate(),
     calendar.getUTCHours(),calendar.getUTCMinutes(),calendar.getUTCSeconds()).getLunar();
   return [lunar.getYearInGanZhiExact(),lunar.getMonthInGanZhiExact()];
  }
  const first = solarPillars(hour,minute,0);
  const last = time ? first : solarPillars(23,59,59);
  const hourBranch = Math.floor((hour + 1) / 2) % 12;
  // 夜子時不換日: day pillar stays, but 23:00-23:59 takes the next day's 子 hour stem.
 const hourStem = ((stems.indexOf(dayPillar[0]) + (hour >= 23 ? 1 : 0)) % 5 * 2 + hourBranch) % 10;
  return {
   pillars:[...first.map((pillar,i) => pillar === last[i] ? [pillar] : [pillar,last[i]]),
    [dayPillar],time ? [stems[hourStem] + branches[hourBranch]] : []],
   dayMaster:dayPillar[0] + elements[stems.indexOf(dayPillar[0])],
   crossesTerm:first.some((pillar,i) => pillar !== last[i])
  };
 }
 if (typeof module === 'object') module.exports = calculate;
 else root.calculateCourtyardBazi = calculate;
})(globalThis);
