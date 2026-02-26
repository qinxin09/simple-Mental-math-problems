const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, ImageRun } = require('docx');
const QRCode = require('qrcode');

class QRCodeInDocx {
    constructor() {
        // 二维码选项
        this.qrOptions = {
            errorCorrectionLevel: 'H', // 容错级别：L、M、Q、H
            type: 'png',
            quality: 0.92,
            margin: 1,
            color: {
                dark: '#000000', // 黑色方块
                light: '#FFFFFF' // 白色背景
            },
            width: 150, // 二维码宽度（像素）
        };
    }

    /**
     * 生成二维码
     * @param {string} data - 要编码的数据
     * @returns {Promise<Buffer>} - 二维码图像Buffer
     */
    async generateQRCode(data) {
        try {
            // 生成二维码的DataURL
            const qrDataUrl = await QRCode.toDataURL(data, this.qrOptions);
            
            // 将DataURL转换为Buffer
            const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '');
            return Buffer.from(base64Data, 'base64');
        } catch (error) {
            console.error('生成二维码失败:', error);
            throw error;
        }
    }

    /**
     * 创建包含文字和二维码的文档
     * @param {Object} params - 参数对象
     * @param {string} params.text - 文字内容
     * @param {string} params.qrData - 二维码数据
     * @param {string} params.outputPath - 输出文件路径
     */
    async createTextWithQRDoc(params) {
        const { text, qrData, outputPath } = params;
        
        try {
            // 生成二维码
            const qrBuffer = await this.generateQRCode(qrData);
            
            // 创建文档
            const doc = new Document({
                sections: [{
                    properties: {},
                    children: [
                        // 示例1：文字和二维码在同一行
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: `${text} `,
                                    size: 28, // 14pt
                                }),
                                new ImageRun({
                                    data: qrBuffer,
                                    transformation: {
                                        width: 100,  // 文档中的宽度（1/4英寸）
                                        height: 100, // 文档中的高度
                                    },
                                    floating: {
                                        horizontalPosition: {
                                            relative: 'margin',
                                            offset: 0,
                                        },
                                        verticalPosition: {
                                            relative: 'line',
                                            offset: 0,
                                        },
                                        wrap: {
                                            type: 'square',
                                            side: 'right',
                                        },
                                    },
                                }),
                            ],
                        }),
                        
                        // 示例2：文字在上，二维码在右下角
                        new Paragraph({
                            text: "产品编码:",
                            heading: "Heading2",
                        }),
                        new Paragraph({
                            text: qrData,
                            spacing: { after: 200 },
                        }),
                        new Paragraph({
                            children: [
                                new ImageRun({
                                    data: qrBuffer,
                                    transformation: {
                                        width: 80,
                                        height: 80,
                                    },
                                }),
                            ],
                            alignment: "right",
                        }),
                        
                        // 示例3：多个文字+二维码组合
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: "订单ID: ",
                                    bold: true,
                                }),
                                new TextRun({
                                    text: qrData.substring(0, 20),
                                }),
                                new TextRun({
                                    text: " ",
                                }),
                                new ImageRun({
                                    data: qrBuffer,
                                    transformation: {
                                        width: 60,
                                        height: 60,
                                    },
                                }),
                            ],
                        }),
                        
                        // 示例4：表格形式（文字和二维码在表格单元格中）
                        new Paragraph({
                            children: [
                                new TextRun({
                                    text: "数字编码:",
                                    bold: true,
                                    size: 24,
                                }),
                                new TextRun({
                                    text: " ",
                                    size: 24,
                                }),
                                new ImageRun({
                                    data: qrBuffer,
                                    transformation: {
                                        width: 70,
                                        height: 70,
                                    },
                                }),
                            ],
                        }),
                        new Paragraph({
                            text: qrData,
                            size: 20,
                            color: "444444",
                        }),
                    ],
                }],
            });

            // 保存文档
            const buffer = await Packer.toBuffer(doc);
            fs.writeFileSync(outputPath, buffer);
            
            console.log(`文档已生成: ${outputPath}`);
            return outputPath;
            
        } catch (error) {
            console.error('创建文档失败:', error);
            throw error;
        }
    }

    /**
     * 批量生成文档
     * @param {Array} items - 项目数组
     */
    async batchGenerate(items) {
        const results = [];
        
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const outputPath = `./output/text_qr_${i + 1}.docx`;
            
            try {
                const result = await this.createTextWithQRDoc({
                    text: item.text,
                    qrData: item.data,
                    outputPath: outputPath
                });
                results.push({ success: true, path: result });
            } catch (error) {
                results.push({ success: false, error: error.message });
            }
        }
        
        return results;
    }

    /**
     * 生成带格式的数字字符串
     * @param {string} data - 40位数字
     * @returns {string} - 格式化后的字符串
     */
    formatLongNumber(data) {
        // 每5位添加一个空格，便于阅读
        if (data.length === 40) {
            return data.replace(/(\d{5})/g, '$1 ').trim();
        }
        return data;
    }
}

// 使用示例
async function main() {
    const generator = new QRCodeInDocx();
    
    // 示例：40位数字
    const longNumber = "1234567890123456789012345678901234567890";
    
    await generator.createTextWithQRDoc({
        text: "序列号:",
        qrData: longNumber,
        outputPath: path.join(__dirname, "./QR.docx")
    });
    
    console.log("文档创建完成!");
    
    // 批量生成示例
    // const items = [
    //     {
    //         text: "产品A编码",
    //         data: "2024011500012345678901234567890123456789"
    //     },
    //     {
    //         text: "产品B编码",
    //         data: "9876543210987654321098765432109876543210"
    //     }
    // ];
    
    // const batchResults = await generator.batchGenerate(items);
    // console.log("批量生成结果:", batchResults);
}

// 运行主函数
if (require.main === module) {
    main().catch(console.error);
}

module.exports = QRCodeInDocx;