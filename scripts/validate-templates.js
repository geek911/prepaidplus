#!/usr/bin/env node
/**
 * Template validation script
 * Validates that all .f7 templates follow the proper <template> and <style> structure
 */

import fs from 'fs';
import path from 'path';
import { glob } from 'glob';

const srcPath = path.resolve(process.cwd(), 'src');

async function validateTemplates() {
    console.log('🔍 Validating Framework7 templates...\n');

    try {
        // Find all .f7 files
        const templateFiles = await glob('**/*.f7', { cwd: srcPath });

        let totalFiles = 0;
        let validFiles = 0;
        let filesWithIssues = [];

        for (const templateFile of templateFiles) {
            totalFiles++;
            const fullPath = path.join(srcPath, templateFile);
            const content = fs.readFileSync(fullPath, 'utf-8');

            const issues = validateTemplateContent(content, templateFile);

            if (issues.length === 0) {
                validFiles++;
                console.log(`✅ ${templateFile}`);
            } else {
                filesWithIssues.push({ file: templateFile, issues });
                console.log(`❌ ${templateFile}`);
                issues.forEach(issue => console.log(`   - ${issue}`));
            }
        }

        console.log(`\n📊 Validation Summary:`);
        console.log(`   Total files: ${totalFiles}`);
        console.log(`   Valid files: ${validFiles}`);
        console.log(`   Files with issues: ${filesWithIssues.length}`);

        if (filesWithIssues.length === 0) {
            console.log('\n🎉 All templates are properly structured!');
            process.exit(0);
        } else {
            console.log('\n❌ Some templates need attention.');
            process.exit(1);
        }

    } catch (error) {
        console.error('Error during validation:', error);
        process.exit(1);
    }
}

function validateTemplateContent(content, filename) {
    const issues = [];

    // Check for template tags
    const templateMatch = content.match(/<template>([\s\S]*?)<\/template>/);
    if (!templateMatch) {
        issues.push('Missing <template> tags');
    }

    // Check for style tags
    const styleMatch = content.match(/<style>([\s\S]*?)<\/style>/);
    if (!styleMatch) {
        issues.push('Missing <style> tags (consider adding empty <style></style> if no styles needed)');
    }

    // Check for inline styles
    const inlineStyles = content.match(/style\s*=\s*["'][^"']*["']/g);
    if (inlineStyles && inlineStyles.length > 0) {
        issues.push(`Found ${inlineStyles.length} inline style${inlineStyles.length > 1 ? 's' : ''} - should be moved to <style> section`);
    }

    // Check template structure
    if (templateMatch) {
        const templateContent = templateMatch[1];

        // Warn about deeply nested divs with inline styles
        const deepInlineStyles = templateContent.match(/<div[^>]*style\s*=/g);
        if (deepInlineStyles && deepInlineStyles.length > 0) {
            issues.push('Found div elements with inline styles inside template');
        }
    }

    // Check that style section is after template section
    const templateIndex = content.indexOf('<template>');
    const styleIndex = content.indexOf('<style>');

    if (templateIndex !== -1 && styleIndex !== -1 && styleIndex < templateIndex) {
        issues.push('Style section should come after template section');
    }

    return issues;
}

// Run validation
validateTemplates();