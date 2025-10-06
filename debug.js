// 编码解码调试脚本
class EncodingDebugger {
    constructor() {
        this.charset = '春夏秋冬东南西北上下左右';
        this.idealText = '支持中文字符、英文字符、数字、特殊符号的全部范围';
        this.actualDecoded = '⁬????????䲚???';
    }

    // 详细分析字符的Unicode信息
    analyzeCharacter(char) {
        const codePoint = char.codePointAt(0);
        const utf16 = char.charCodeAt(0);
        const hex = codePoint.toString(16).toUpperCase().padStart(4, '0');
        const binary = codePoint.toString(2).padStart(16, '0');
        
        return {
            char: char,
            codePoint: codePoint,
            utf16: utf16,
            hex: `U+${hex}`,
            binary: binary,
            category: this.getUnicodeCategory(codePoint),
            isVisible: this.isVisibleCharacter(char),
            isControlChar: this.isControlCharacter(codePoint),
            charName: this.getCharacterName(codePoint)
        };
    }

    // 获取Unicode字符类别
    getUnicodeCategory(codePoint) {
        if (codePoint >= 0x4E00 && codePoint <= 0x9FFF) return 'CJK统一汉字';
        if (codePoint >= 0x3400 && codePoint <= 0x4DBF) return 'CJK扩展A';
        if (codePoint >= 0x20000 && codePoint <= 0x2A6DF) return 'CJK扩展B';
        if (codePoint >= 0xF900 && codePoint <= 0xFAFF) return 'CJK兼容汉字';
        if (codePoint >= 0x0041 && codePoint <= 0x005A) return 'ASCII大写字母';
        if (codePoint >= 0x0061 && codePoint <= 0x007A) return 'ASCII小写字母';
        if (codePoint >= 0x0030 && codePoint <= 0x0039) return 'ASCII数字';
        if (codePoint >= 0x0020 && codePoint <= 0x007E) return 'ASCII可见字符';
        if (codePoint >= 0x3000 && codePoint <= 0x303F) return 'CJK符号和标点';
        if (codePoint >= 0xFF00 && codePoint <= 0xFFEF) return '全角ASCII';
        if (codePoint >= 0x2000 && codePoint <= 0x206F) return '通用标点';
        if (codePoint < 0x0020) return 'C0控制字符';
        if (codePoint >= 0x007F && codePoint <= 0x009F) return 'C1控制字符';
        if (codePoint >= 0x2060 && codePoint <= 0x206F) return '格式字符';
        return '其他Unicode字符';
    }

    // 获取字符名称
    getCharacterName(codePoint) {
        const names = {
            0x002C: 'COMMA',
            0x3001: 'IDEOGRAPHIC COMMA',
            0x3002: 'IDEOGRAPHIC FULL STOP',
            0x0020: 'SPACE',
            0x3000: 'IDEOGRAPHIC SPACE',
            0x202C: 'POP DIRECTIONAL FORMATTING',
            0x202D: 'LEFT-TO-RIGHT OVERRIDE',
            0x202E: 'RIGHT-TO-LEFT OVERRIDE',
            0x2069: 'POP DIRECTIONAL ISOLATE',
            0x206A: 'INHIBIT SYMMETRIC SWAPPING',
            0x206B: 'ACTIVATE SYMMETRIC SWAPPING',
            0x206C: 'INHIBIT ARABIC FORM SHAPING',
            0x206D: 'ACTIVATE ARABIC FORM SHAPING',
            0x206E: 'NATIONAL DIGIT SHAPES',
            0x206F: 'NOMINAL DIGIT SHAPES'
        };
        return names[codePoint] || `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`;
    }

    // 检查是否为可见字符
    isVisibleCharacter(char) {
        const code = char.codePointAt(0);
        return code >= 0x0020 && code !== 0x007F && !(code >= 0x0080 && code <= 0x009F) && !(code >= 0x2000 && code <= 0x200F);
    }

    // 检查是否为控制字符
    isControlCharacter(codePoint) {
        return (codePoint < 0x0020) || 
               (codePoint >= 0x007F && codePoint <= 0x009F) ||
               (codePoint >= 0x2000 && codePoint <= 0x200F) ||
               (codePoint >= 0x2028 && codePoint <= 0x202F) ||
               (codePoint >= 0x2060 && codePoint <= 0x206F);
    }

    // 分析字符集的编码能力
    analyzeCharsetCapacity() {
        const charsetLength = this.charset.length;
        const analysis = {
            charsetLength: charsetLength,
            singleCharCapacity: charsetLength,
            doubleCharCapacity: charsetLength * charsetLength,
            tripleCharCapacity: charsetLength * charsetLength * charsetLength,
            quadrupleCharCapacity: Math.pow(charsetLength, 4),
            quintupleCharCapacity: Math.pow(charsetLength, 5),
            sextupleCharCapacity: Math.pow(charsetLength, 6)
        };

        // 分析理想文本中字符的编码需求
        const charRequirements = [];
        for (let char of this.idealText) {
            const codePoint = char.codePointAt(0);
            let requiredLength = 1;
            let capacity = charsetLength;
            
            while (codePoint >= capacity && requiredLength < 6) {
                requiredLength++;
                capacity *= charsetLength;
            }
            
            charRequirements.push({
                char: char,
                codePoint: codePoint,
                requiredLength: requiredLength,
                canEncode: codePoint < analysis.sextupleCharCapacity
            });
        }

        return {
            capacity: analysis,
            requirements: charRequirements
        };
    }

    // 模拟编码过程
    simulateEncoding(text) {
        const results = [];
        const charsetLength = this.charset.length;
        
        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const charCode = char.codePointAt(0);
            
            // 计算所需编码长度
            let encodeLength = 3;
            let tempCode = charCode;
            while (tempCode >= Math.pow(charsetLength, encodeLength - 1) && encodeLength < 6) {
                encodeLength++;
                tempCode = Math.floor(tempCode / charsetLength);
            }
            
            // 计算位置偏移
            const positionOffset = (i * 7 + text.length * 3) % charsetLength;
            
            // 模拟编码
            let encoded = '';
            let remainingCode = charCode;
            
            // 第一个字符表示编码长度
            const lengthChar = (encodeLength - 3 + positionOffset) % charsetLength;
            encoded += this.charset[lengthChar];
            
            // 后续字符表示数值
            for (let j = 0; j < encodeLength; j++) {
                const digit = remainingCode % charsetLength;
                const offsetDigit = (digit + positionOffset + j) % charsetLength;
                encoded += this.charset[offsetDigit];
                remainingCode = Math.floor(remainingCode / charsetLength);
            }
            
            results.push({
                position: i,
                char: char,
                charCode: charCode,
                encodeLength: encodeLength,
                positionOffset: positionOffset,
                encoded: encoded,
                encodedLength: encoded.length
            });
        }
        
        return results;
    }

    // 分析解码结果中的问题字符
    analyzeDecodingIssues() {
        const issues = [];
        
        for (let i = 0; i < this.actualDecoded.length; i++) {
            const char = this.actualDecoded[i];
            const analysis = this.analyzeCharacter(char);
            
            if (char === '?') {
                issues.push({
                    position: i,
                    type: 'DECODE_FAILURE',
                    description: '解码失败，返回问号',
                    char: char,
                    analysis: analysis
                });
            } else if (analysis.isControlChar) {
                issues.push({
                    position: i,
                    type: 'CONTROL_CHARACTER',
                    description: '解码为控制字符',
                    char: char,
                    analysis: analysis
                });
            } else if (!analysis.isVisible) {
                issues.push({
                    position: i,
                    type: 'INVISIBLE_CHARACTER',
                    description: '解码为不可见字符',
                    char: char,
                    analysis: analysis
                });
            }
        }
        
        return issues;
    }

    // 生成完整的调试报告
    generateDebugReport() {
        console.log('=== 编码解码调试报告 ===\n');
        
        // 1. 字符集分析
        console.log('1. 字符集分析:');
        console.log(`字符集: ${this.charset}`);
        console.log(`字符集长度: ${this.charset.length}`);
        
        const charsetAnalysis = [];
        for (let char of this.charset) {
            charsetAnalysis.push(this.analyzeCharacter(char));
        }
        console.table(charsetAnalysis);
        
        // 2. 编码能力分析
        console.log('\n2. 编码能力分析:');
        const capacity = this.analyzeCharsetCapacity();
        console.log('编码容量:');
        console.table(capacity.capacity);
        
        console.log('\n字符编码需求:');
        console.table(capacity.requirements);
        
        // 3. 理想文本分析
        console.log('\n3. 理想文本分析:');
        const idealAnalysis = [];
        for (let char of this.idealText) {
            idealAnalysis.push(this.analyzeCharacter(char));
        }
        console.table(idealAnalysis);
        
        // 4. 实际解码结果分析
        console.log('\n4. 实际解码结果分析:');
        const actualAnalysis = [];
        for (let char of this.actualDecoded) {
            actualAnalysis.push(this.analyzeCharacter(char));
        }
        console.table(actualAnalysis);
        
        // 5. 解码问题分析
        console.log('\n5. 解码问题分析:');
        const issues = this.analyzeDecodingIssues();
        console.table(issues);
        
        // 6. 编码模拟
        console.log('\n6. 编码过程模拟:');
        const encodingSimulation = this.simulateEncoding(this.idealText.substring(0, 5));
        console.table(encodingSimulation);
        
        // 7. 对比分析
        console.log('\n7. 字符对比分析:');
        const comparison = [];
        const maxLength = Math.max(this.idealText.length, this.actualDecoded.length);
        for (let i = 0; i < maxLength; i++) {
            const idealChar = i < this.idealText.length ? this.idealText[i] : '';
            const actualChar = i < this.actualDecoded.length ? this.actualDecoded[i] : '';
            comparison.push({
                position: i,
                ideal: idealChar,
                idealCode: idealChar ? idealChar.codePointAt(0) : 0,
                actual: actualChar,
                actualCode: actualChar ? actualChar.codePointAt(0) : 0,
                match: idealChar === actualChar
            });
        }
        console.table(comparison);
        
        return {
            charsetAnalysis,
            capacity,
            idealAnalysis,
            actualAnalysis,
            issues,
            encodingSimulation,
            comparison
        };
    }
}

// 创建调试器实例并运行分析
const encodingDebugger = new EncodingDebugger();
const report = encodingDebugger.generateDebugReport();

// 导出调试器供外部使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EncodingDebugger;
} else if (typeof window !== 'undefined') {
    window.EncodingDebugger = EncodingDebugger;
}