const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, ImageRun } = require('docx');
const jsbarcode = require('jsbarcode');
const { createCanvas } = require('canvas');

async function createSimpleBarcodeDoc() {
    // 生成一维码图像
    const canvas = createCanvas(400, 200);
    jsbarcode(canvas, '111 146 234 126 345 \n 333 322 345 123 456', {
        format: 'CODE128',
        width: 3,
        height: 100,
        displayValue: false,
        fontSize: 20
    });
    
    const barcodeBuffer = canvas.toBuffer('image/png');
    
    // 创建文档
    const doc = new Document({
        sections: [{
            children: [
                new Paragraph('产品一维码'),
                new Paragraph({
                    children: [
                        new ImageRun({
                            data: barcodeBuffer,
                            transformation: { width: 400, height: 150 }
                        })
                    ]
                }),
                new Paragraph(`编码: PRODUCT12345`),
                new Paragraph(`日期: ${new Date().toLocaleDateString()}`)
            ]
        }]
    });
    
    // 保存
    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(path.join(__dirname,'simple_barcode.docx'), buffer);
    console.log('文档已生成!');
}

createSimpleBarcodeDoc();