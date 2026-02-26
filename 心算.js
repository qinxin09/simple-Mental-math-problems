const fs = require('fs')
const path = require('path')
const saveFilePath = path.join(__dirname, '题目.txt')
let 两位随机数 = []
let 一位数随机数 = []
let text = ''
const 排除数字 = [0, 1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]

function 生成随机数() {
  for (let i = 0; i < 100; i++) {
    while (两位随机数.length < 100) {
      const num = Math.floor(Math.random() * 100)
      if (!排除数字.includes(num) && num >= 10 && num <= 99) {
        两位随机数.push(num)
      }
    }
    while (一位数随机数.length < 100) {
      const num = Math.floor(Math.random() * 10)
      if (!排除数字.includes(num) && num >= 2 && num <= 9) {
        一位数随机数.push(num)
      }
    }
  }
}

function 生成文本(title, data, operator = '+') {
  text += `${title}：\n`
  for (let i = 0; i < data.length; i++) {
    const item = data[i]
    if (operator === '÷') {
      text += `${item[0]} ÷ ${item[1]} = \t\t`
    } else if (operator === '×') {
      text += `${item[0]} × ${item[1]} = \t\t`
    } else if (operator === '-') {
      text += `${item[0]} - ${item[1]} = \t\t`
    } else {
      text += `${item[0]} + ${item[1]} = \t\t`
    }

    // 每行显示4个题目
    if ((i + 1) % 5 === 0) {
      text += '\n'
    }
  }
  text += '\n'
}

/**
 * 生成加法题目的函数
 * @param {boolean} [进位=false] - 是否生成需要进位的加法题
 * @param {number} [mount=12] - 生成的题目数量
 */
function 生成加法(进位 = false, mount = 12) {
  const result = []
  const 已使用组合 = new Set()

  while (result.length < mount) {
    const index1 = Math.floor(Math.random() * 两位随机数.length)
    const index2 = Math.floor(Math.random() * 两位随机数.length)

    if (index1 === index2) continue

    const num1 = 两位随机数[index1]
    const num2 = 两位随机数[index2]

    // 检查是否已使用该组合
    const key1 = `${num1},${num2}`
    const key2 = `${num2},${num1}`
    if (已使用组合.has(key1) || 已使用组合.has(key2)) continue

    // 检查尾数不相同
    const 尾数1 = num1 % 10
    const 尾数2 = num2 % 10
    if (尾数1 === 尾数2) continue

    // 检查差大于15
    if (Math.abs(num1 - num2) <= 15) continue

    // 检查是否进位
    if (进位) {
      if (尾数1 + 尾数2 < 10) continue
    } else {
      if (尾数1 + 尾数2 >= 10) continue
    }

    result.push([num1, num2])
    已使用组合.add(key1)
    已使用组合.add(key2)
  }

  return result
}

function 生成减法(借位 = false, mount = 12) {
  const result = []
  const 已使用组合 = new Set()

  while (result.length < mount) {
    const index1 = Math.floor(Math.random() * 两位随机数.length)
    const index2 = Math.floor(Math.random() * 两位随机数.length)

    if (index1 === index2) continue

    let num1 = 两位随机数[index1]
    let num2 = 两位随机数[index2]

    // 确保被减数大于减数
    if (num1 < num2) {
      ;[num1, num2] = [num2, num1]
    }

    // 检查是否已使用该组合
    const key = `${num1},${num2}`
    if (已使用组合.has(key)) continue

    // 检查尾数不相同
    const 尾数1 = num1 % 10
    const 尾数2 = num2 % 10
    if (尾数1 === 尾数2) continue

    // 检查差大于15
    if (num1 - num2 <= 15) continue

    // 检查是否借位
    if (借位) {
      if (尾数1 >= 尾数2) continue
    } else {
      if (尾数1 < 尾数2) continue
    }

    result.push([num1, num2])
    已使用组合.add(key)
  }

  return result
}

function 生成乘法(mount = 12) {
  const result = []
  const 已使用组合 = new Set()

  while (result.length < mount) {
    const index1 = Math.floor(Math.random() * 一位数随机数.length)
    const index2 = Math.floor(Math.random() * 两位随机数.length)

    const num1 = 一位数随机数[index1]
    const num2 = 两位随机数[index2]

    // 检查是否已使用该组合
    const key1 = `${num1},${num2}`
    const key2 = `${num2},${num1}`
    if (已使用组合.has(key1) || 已使用组合.has(key2)) continue

    // 避免太简单的乘法（如乘以1或0）
    if (num1 === 1) continue

    // 确保乘积是两位数或三位数，不是太简单
    const product = num1 * num2
    if (product < 20) continue

    result.push([num1, num2])
    已使用组合.add(key1)
    已使用组合.add(key2)
  }

  return result
}

function 生成除法(余数 = false, mount = 12) {
  const result = []
  const 已使用组合 = new Set()

  while (result.length < mount) {
    const index1 = Math.floor(Math.random() * 两位随机数.length)
    const index2 = Math.floor(Math.random() * 一位数随机数.length)

    let 被除数 = 两位随机数[index1]
    const 除数 = 一位数随机数[index2]

    // 避免除数为1
    if (除数 === 1) continue

    // 确保被除数大于除数
    if (被除数 < 除数) {
      // 如果被除数小于除数，找一个合适的倍数
      const 倍数 = Math.floor(Math.random() * 5) + 2
      被除数 = 除数 * 倍数
    }

    // 检查是否已使用该组合
    const key = `${被除数},${除数}`
    if (已使用组合.has(key)) continue

    // 检查余数条件
    if (余数) {
      if (被除数 % 除数 === 0) {
        // 如果有余数，调整被除数使其有余数
        const 商 = Math.floor(被除数 / 除数)
        被除数 = 除数 * 商 + Math.floor(Math.random() * (除数 - 1)) + 1

        // 确保被除数仍然是两位数
        if (被除数 < 10 || 被除数 > 99) continue
        const newKey = `${被除数},${除数}`
        if (已使用组合.has(newKey)) continue
      }
    } else {
      if (被除数 % 除数 !== 0) continue
    }

    // 确保商不是太简单
    const 商 = Math.floor(被除数 / 除数)
    if (商 < 2) continue

    result.push([被除数, 除数])
    已使用组合.add(`${被除数},${除数}`)
  }

  return result
}

function 保存题目() {
  fs.writeFileSync(saveFilePath, text, 'utf8')
  console.log(`题目已保存到: ${saveFilePath}`)
}

// 主函数
function 生成所有题目() {
  const 题数 = 20
  console.log('开始生成题目...')

  // 生成随机数池
  生成随机数()

  // 生成加法题目（不进位）
  const 加法题目1 = 生成加法(false, 题数)
  生成文本('加法（不进位）', 加法题目1, '+')

  // 生成加法题目（进位）
  const 加法题目2 = 生成加法(true, 题数)
  生成文本('加法（进位）', 加法题目2, '+')

  // 生成减法题目（不借位）
  const 减法题目1 = 生成减法(false, 题数)
  生成文本('减法（不借位）', 减法题目1, '-')

  // 生成减法题目（借位）
  const 减法题目2 = 生成减法(true, 题数)
  生成文本('减法（借位）', 减法题目2, '-')

  // 生成乘法题目
  const 乘法题目 = 生成乘法(12)
  生成文本('乘法', 乘法题目, '×')

  // 生成除法题目（整除）
  const 除法题目1 = 生成除法(false, 题数)
  生成文本('除法（整除）', 除法题目1, '÷')

  // 生成除法题目（有余数）
  const 除法题目2 = 生成除法(true, 题数)
  生成文本('除法（有余数）', 除法题目2, '÷')

  // 保存到文件
  保存题目()
}

// 运行生成题目
生成所有题目()
