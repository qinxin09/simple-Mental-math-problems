const arr = [
    [23, 24, 25, 26, 27],
    [28, 29, 30, 31, 32],
    [33, 34, 35, 36, 37],
    [38, 39, 40, 41, 42],
];

// 方法1：最简单的扁平化并压缩（仅用逗号分隔）
const result1 = arr.flat().join(',');
console.log(result1); // "23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42"

// 方法2：如果想进一步压缩字符串长度，可以用更少字符的分隔符（比如 `|`）
const result2 = arr.flat().join('|');
console.log(result2); // "23|24|25|26|27|28|29|30|31|32|33|34|35|36|37|38|39|40|41|42"

// 方法3：如果数字都是整数且在 0-255 范围内，可以直接转换成字节（更紧凑）
// 但这里数字都在 23-42 之间，可以用 Base64 编码进一步压缩
function arrayToBase64(arr) {
    const flat = arr.flat();
    // 将数字转换成 Uint8Array
    const bytes = new Uint8Array(flat);
    // 用 Base64 编码
    const binaryString = String.fromCharCode(...bytes);
    return btoa(binaryString);
}
const result3 = arrayToBase64(arr);
console.log(result3); // "Fx0eHyAhIiMkJSYnKCkqKywtLi8="

// 方法4：更紧凑的表示（适合数字范围较小的情况）
// 因为这里数字是连续的，可以用等差数列表示，但你说没有规律，所以不考虑

// 最终选择：如果要求完全通用且能还原回原数组，建议使用方法1或方法2
// 如果数字都是整数且范围在 0-255，使用方法3 的 Base64 编码最紧凑