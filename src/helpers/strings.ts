export const capitalizeFirstLetter = <T extends string>(str: T): string => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const capitalizeWords = (str: string): string => {
    if (!str) return '';
    return str
        .toLowerCase()
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};

export const replaceUnderscore = (str: string): string => {
    if (!str) return '';
    return str.replace(/_/g, ' ');
};

export const replaceUnderscoreAndCapitalize = (str: string): string => {
    if (!str) return '';
    return capitalizeWords(replaceUnderscore(str));
};
