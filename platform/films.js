// Film catalogue: name, speed, type, process. Photos join a stock by its exact name.
const FILMS = [
  ["Kodak Gold 200", 200, "彩色负片", "C-41"], ["Kodak ColorPlus 200", 200, "彩色负片", "C-41"], ["Kodak UltraMax 400", 400, "彩色负片", "C-41"],
  ["Kodak Portra 160", 160, "彩色负片", "C-41"], ["Kodak Portra 400", 400, "彩色负片", "C-41"], ["Kodak Portra 800", 800, "彩色负片", "C-41"],
  ["Kodak Ektar 100", 100, "彩色负片", "C-41"], ["Kodak Ektachrome E100", 100, "彩色反转片", "E-6"], ["Kodak Tri-X 400", 400, "黑白负片", "黑白"],
  ["Kodak T-Max 400", 400, "黑白负片", "黑白"], ["Fujifilm 200", 200, "彩色负片", "C-41"], ["Fujifilm 400", 400, "彩色负片", "C-41"],
  ["Fujifilm Velvia 50", 50, "彩色反转片", "E-6"], ["Fujifilm Provia 100F", 100, "彩色反转片", "E-6"], ["Ilford HP5 Plus 400", 400, "黑白负片", "黑白"],
  ["Ilford FP4 Plus 125", 125, "黑白负片", "黑白"], ["Ilford Delta 3200", 3200, "黑白负片", "黑白"], ["CineStill 400D", 400, "彩色负片", "C-41"],
  ["CineStill 800T", 800, "彩色负片", "C-41"], ["乐凯 SHD 100", 100, "黑白负片", "黑白"],
].map(([name, iso, type, process]) => ({ name, iso, type, process }));
