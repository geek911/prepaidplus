// Template loading utilities for Framework7 templates
// Handles both Node.js (for testing) and browser environments

/**
 * Loads and parses a Framework7 template file
 * For testing, templates are loaded using Node.js fs module
 * For browser, this would typically use fetch or be pre-bundled
 * @param {string} templatePath - Path to the template file
 * @returns {Object} - Object with html and css properties
 */
export function loadTemplate(templatePath) {
    try {
        // For Node.js environment (testing) - synchronous loading
        if (typeof window === "undefined") {
            try {
                const fs = require("fs");
                const path = require("path");

                // Handle relative paths from the workspace root
                const fullPath = path.resolve(
                    process.cwd(),
                    "src",
                    templatePath
                );
                const content = fs.readFileSync(fullPath, "utf-8");
                return parseTemplate(content);
            } catch (nodeError) {
                console.error(
                    `Node.js template loading failed for ${templatePath}:`,
                    nodeError
                );
                return { html: "", css: "" };
            }
        }

        // For browser environment - would typically use fetch or pre-bundled templates
        // For now, return empty to allow graceful fallback
        console.warn(
            `Browser template loading not implemented for ${templatePath}`
        );
        return { html: "", css: "" };
    } catch (error) {
        console.error(`Error loading template ${templatePath}:`, error);
        return { html: "", css: "" };
    }
}

/**
 * Parses template content to extract HTML and CSS
 * @param {string} content - Template file content
 * @returns {Object} - Object with html and css properties
 */
function parseTemplate(content) {
    // Extract template content
    const templateMatch = content.match(/<template>([\s\S]*?)<\/template>/);
    const styleMatch = content.match(/<style>([\s\S]*?)<\/style>/);

    return {
        html: templateMatch ? templateMatch[1].trim() : "",
        css: styleMatch ? styleMatch[1].trim() : "",
    };
}

/**
 * Injects CSS into the document head
 * @param {string} css - CSS content to inject
 * @param {string} id - Unique ID for the style element
 */
export function injectCSS(css, id = "dynamic-styles") {
    if (!css || typeof document === "undefined") return;

    // Remove existing style with same ID
    const existingStyle = document.getElementById(id);
    if (existingStyle) {
        existingStyle.remove();
    }

    // Create and inject new style element
    const styleElement = document.createElement("style");
    styleElement.id = id;
    styleElement.textContent = css;
    document.head.appendChild(styleElement);
}

/**
 * Renders a template with data using simple string replacement
 * @param {string} template - Template string with {{placeholder}} syntax
 * @param {Object} data - Data object to replace placeholders
 * @returns {string} - Rendered template string
 */
export function renderTemplate(template, data = {}) {
    if (!template) return "";

    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
        return data[key] !== undefined ? data[key] : match;
    });
}

/**
 * Creates DOM element from template string
 * @param {string} templateString - HTML template string
 * @returns {DocumentFragment} - Document fragment with parsed elements
 */
export function createElementFromTemplate(templateString) {
    if (typeof document === "undefined") return null;

    const template = document.createElement("template");
    template.innerHTML = templateString.trim();
    return template.content;
}

/**
 * Helper to toggle CSS classes for state management
 * @param {Element} element - Target element
 * @param {string} baseClass - Base CSS class
 * @param {string} state - State to apply (will be combined with baseClass)
 * @param {Array<string>} allStates - All possible states to remove
 */
export function toggleState(element, baseClass, state, allStates = []) {
    if (!element || typeof element.classList === "undefined") return;

    // Remove all state classes
    allStates.forEach((s) => {
        element.classList.remove(`${baseClass}-${s}`);
    });

    // Add new state class
    if (state) {
        element.classList.add(`${baseClass}-${state}`);
    }
}

export default {
    loadTemplate,
    injectCSS,
    renderTemplate,
    createElementFromTemplate,
    toggleState,
};
