/**
 * @document 基于nodejs生成口算题导出两份docx, 其中一份是答案，适用于小学数学加减乘除
 * 安装模块
* npm i docx
 */
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, AlignmentType, BorderStyle } = require('docx')
const fs = require('fs')
const path = require('path')
const config = {
  题数: 40,
  table:{
    rowLength: 5,
  },
  writeTitle: false,
  student: false,
  emptyLine:false,// 每类题后空一行
  margin: {
    top: 567 * 0.3, // 0.3cm
    right: 567 * 0.5,
    bottom: 567 * 0.1,
    left: 567 * 0.5
  }
}
const saveFilePath = path.join(__dirname, '数学练习题.docx')
const saveAnswerFilePath = path.join(__dirname, '数学练习题-答案.docx')
let 两位随机数 = []
let 一位数随机数 = []
const 排除数字 = [0, 1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]

// 使用文档部分数组而不是单个文档
let docSections = []
let docSectionsAnswer = []

function 生成随机数() {
  // 清空数组重新生成
  两位随机数 = []
  一位数随机数 = []

  while (两位随机数.length < 100) {
    const num = Math.floor(Math.random() * 90) + 10 // 10-99
    if (!排除数字.includes(num) && num >= 10 && num <= 99) {
      两位随机数.push(num)
    }
  }

  while (一位数随机数.length < 100) {
    const num = Math.floor(Math.random() * 9) + 1 // 1-9
    if (!排除数字.includes(num) && num >= 1 && num <= 9) {
      一位数随机数.push(num)
    }
  }
}

function 添加标题(title) {
  docSections.push(
    new Paragraph({
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 32
        })
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 }
    })
  )
  docSectionsAnswer.push(new Paragraph({
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 32
        })
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 }
    }))
  
}

function 添加题目(title, data, operator = '+') {
  // 添加章节标题
  docSections.push(
    new Paragraph({
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 24
        })
      ],
    //   spacing: { before: 200, after: 200 }
      spacing: { before: 100, after: 200 }
    })
  )
  docSectionsAnswer.push(
    new Paragraph({
      children: [
        new TextRun({
          text: title,
          bold: true,
          size: 24
        })
      ],
    //   spacing: { before: 200, after: 200 }
      spacing: { before: 100, after: 200 }
    })
  )

  // 如果没有数据，创建一个简单的段落
  if (!data || data.length === 0) {
    docSections.push(
      new Paragraph({
        children: [
          new TextRun({
            text: '暂无题目',
            size: 20
          })
        ],
        spacing: { after: 200 }
      })
    )
    docSectionsAnswer.push(
      new Paragraph({
        children: [
          new TextRun({
            text: '暂无题目',
            size: 20
          })
        ],
        spacing: { after: 200 }
      })
    )
    return
  }

  // 创建表格来排列题目，每行config.table.rowLength个
  const rows = []
  const answerRows = []

  // 每config.table.rowLength个题目一行
  for (let i = 0; i < data.length; i += config.table.rowLength) {
    const cells = []
    const answerCells = []

    for (let j = 0; j < config.table.rowLength; j++) {
      const index = i + j
      let cellContent = ''
      let cellContentAnswer = ''

      if (index < data.length) {
        const item = data[index]

        switch (operator) {
          case '÷':
            cellContent = `${item[0]} ÷ ${item[1]} = `
            let 余数 = item[0] % item[1]
            cellContentAnswer = `${item[0]} ÷ ${item[1]} = ${Math.floor(item[0] / item[1])}${余数!=0?('...'+余数):''}`
            break
          case '×':
            cellContent = `${item[0]} × ${item[1]} = `
            cellContentAnswer = `${item[0]} × ${item[1]} = ${item[0] * item[1]}`
            break
          case '-':
            cellContent = `${item[0]} - ${item[1]} = `
            cellContentAnswer = `${item[0]} - ${item[1]} = ${item[0] - item[1]}`
            break
          default:
            cellContent = `${item[0]} + ${item[1]} = `
            cellContentAnswer = `${item[0]} + ${item[1]} = ${item[0] + item[1]}`
        }

        // 添加下划线作为答案填写处
        cellContent += '_______'
      }

      cells.push(
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: cellContent,
                  size: 20
                })
              ],
              spacing: { line: 300 }
            })
          ],
          margins: {
            top: 100,
            bottom: 100,
            left: 100,
            right: 100
          },
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE }
          },
          width: {
            size: parseInt(100/config.table.rowLength), // 25%宽度，一行4个
            type: 'pct'
          }
        })
      )
      answerCells.push(
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: cellContentAnswer,
                  size: 20
                })
              ],
              spacing: { line: 300 }
            })
          ],
          margins: {
            top: 100,
            bottom: 100,
            left: 100,
            right: 100
          },
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE }
          },
          width: {
            size: parseInt(100/config.table.rowLength), // 25%宽度，一行4个
            type: 'pct'
          }
        })
      )
    }

    // 确保每行都有config.table.rowLength个单元格
    while (cells.length < config.table.rowLength) {
      cells.push(
        new TableCell({
          children: [new Paragraph({})],
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE }
          }
        })
      )
      answerCells.push(
        new TableCell({
          children: [new Paragraph({})],
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE }
          }
        })
      )
    }

    rows.push(
      new TableRow({
        children: cells
      })
    )
    answerRows.push(
      new TableRow({
        children: answerCells
      })
    )
  }

  // 创建表格
  const table = new Table({
    rows: rows,
    width: {
      size: 100,
      type: 'pct'
    },
    columnWidths: [2000, 2000, 2000, 2000] // 固定列宽
  })
  const answerTable = new Table({
    rows: answerRows,
    width: {
      size: 100,
      type: 'pct'
    },
    columnWidths: [2000, 2000, 2000, 2000] // 固定列宽
  })

  docSections.push(table)
  docSectionsAnswer.push(answerTable)
  config.emptyLine && docSections.push(new Paragraph({ text: '', spacing: { after: 200 } }))
  config.emptyLine && docSectionsAnswer.push(new Paragraph({ text: '', spacing: { after: 200 } }))
}

/**
 * 生成加法题目的函数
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

    const key1 = `${num1},${num2}`
    const key2 = `${num2},${num1}`
    if (已使用组合.has(key1) || 已使用组合.has(key2)) continue

    const 尾数1 = num1 % 10
    const 尾数2 = num2 % 10
    if (尾数1 === 尾数2) continue

    if (Math.abs(num1 - num2) <= 15) continue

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

    const key = `${num1},${num2}`
    if (已使用组合.has(key)) continue

    const 尾数1 = num1 % 10
    const 尾数2 = num2 % 10
    if (尾数1 === 尾数2) continue

    if (num1 - num2 <= 15) continue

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

    const key1 = `${num1},${num2}`
    const key2 = `${num2},${num1}`
    if (已使用组合.has(key1) || 已使用组合.has(key2)) continue

    if (num1 === 1) continue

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

    if (除数 === 1) continue

    // 如果被除数小于除数，调整被除数
    if (被除数 < 除数) {
      const 倍数 = Math.floor(Math.random() * 10) + 2
      被除数 = 除数 * 倍数
      // 确保被除数仍然是两位数
      if (被除数 > 99) continue
    }

    const key = `${被除数},${除数}`
    if (已使用组合.has(key)) continue

    if (余数) {
      // 需要有余数
      if (被除数 % 除数 === 0) {
        // 如果没有余数，调整被除数使有余数
        const 商 = Math.floor(被除数 / 除数)
        被除数 = 除数 * 商 + Math.floor(Math.random() * (除数 - 1)) + 1

        // 确保被除数仍然是两位数
        if (被除数 < 10 || 被除数 > 99) continue
        const newKey = `${被除数},${除数}`
        if (已使用组合.has(newKey)) continue
      }
    } else {
      // 需要整除
      if (被除数 % 除数 !== 0) continue
    }

    const 商 = Math.floor(被除数 / 除数)
    if (商 < 2) continue

    result.push([被除数, 除数])
    已使用组合.add(`${被除数},${除数}`)
  }

  return result
}

async function 生成所有题目() {
  console.log('开始生成题目...')

  // 清空文档部分
  docSections = []
  docSectionsAnswer = []

  // 生成随机数池
  生成随机数()

  // 添加文档标题
  config.writeTitle && 添加标题('小学数学练习题')

  // 生成各种类型的题目
  const 加法题目1 = 生成加法(false, config.题数)
  console.log(`生成加法（不进位）题目: ${加法题目1.length} 个`)
  添加题目('一、加法（不进位）', 加法题目1, '+')

  const 加法题目2 = 生成加法(true, config.题数)
  console.log(`生成加法（进位）题目: ${加法题目2.length} 个`)
  添加题目('二、加法（进位）', 加法题目2, '+')

  const 减法题目1 = 生成减法(false, config.题数)
  console.log(`生成减法（不借位）题目: ${减法题目1.length} 个`)
  添加题目('三、减法（不借位）', 减法题目1, '-')

  const 减法题目2 = 生成减法(true, config.题数)
  console.log(`生成减法（借位）题目: ${减法题目2.length} 个`)
  添加题目('四、减法（借位）', 减法题目2, '-')

  const 乘法题目 = 生成乘法(config.题数)
  console.log(`生成乘法题目: ${乘法题目.length} 个`)
  添加题目('五、乘法', 乘法题目, '×')

  const 除法题目1 = 生成除法(false, config.题数)
  console.log(`生成除法（整除）题目: ${除法题目1.length} 个`)
  添加题目('六、除法（整除）', 除法题目1, '÷')

  const 除法题目2 = 生成除法(true, config.题数)
  console.log(`生成除法（有余数）题目: ${除法题目2.length} 个`)
  添加题目('七、除法（有余数）', 除法题目2, '÷')

  // 添加页脚信息
  config.student && docSections.push(
    new Paragraph({
      children: [
        new TextRun({
          text: '姓名：____________',
          bold: true,
          size: 22
        })
      ],
      spacing: { before: 600 }
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: '班级：____________',
          bold: true,
          size: 22
        })
      ],
      spacing: { after: 200 }
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: '日期：____________',
          italic: true,
          size: 18
        })
      ],
      alignment: AlignmentType.RIGHT
    })
  )

  // 创建文档
  const doc = new Document({
    sections: [
      {
        properties: {
          // 设置页面边距（单位：twip，1厘米=567twip，1英寸=1440twip）
          // 这里设置为上下左右各2厘米
          page: {
            margin: {
              ...config.margin
            }
          }
        },
        children: docSections
      }
    ]
  })
  const docAnswer = new Document({
    sections: [
      {
        properties: {
          // 设置页面边距（单位：twip，1厘米=567twip，1英寸=1440twip）
          // 这里设置为上下左右各2厘米
          page: {
            margin: {
              ...config.margin
            }
          }
        },
        children: docSectionsAnswer
      }
    ]
  })

  // 保存文档
  try {
    const buffer = await Packer.toBuffer(doc)
    const bufferAnswer = await Packer.toBuffer(docAnswer)
    fs.writeFileSync(saveFilePath, buffer)
    fs.writeFileSync(saveAnswerFilePath, bufferAnswer)
    console.log(`文档已成功保存到: ${saveFilePath}`)
    console.log(`文档已成功保存到: ${saveAnswerFilePath}`)
  } catch (error) {
    console.error('保存文档时出错:', error)
  }
}

// 运行生成题目
生成所有题目()
