export default class FormUtil {
    static getInputValue(querySelector, trimInput = true) {
        let value = document.querySelector(querySelector).value;
        return trimInput ? value.trim() : value;
    }
}
