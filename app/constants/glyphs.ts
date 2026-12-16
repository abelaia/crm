// Rotor • 24-unit masters. Keep solid details separate from the 1.8-unit contour.
type Drawing = { line?: string; shade?: string; solid?: string }

export const glyphs = {
    payment: {
        line: 'M5 4.5h14q2.5 0 2.5 2.5v10q0 2.5-2.5 2.5H5q-2.5 0-2.5-2.5V7Q2.5 4.5 5 4.5ZM6.5 15h4',
        solid: 'M3 8h18v2.6H3z',
    },
    deposit: {
        line: 'M3 15v3q0 2.5 2.5 2.5h13Q21 20.5 21 18v-3M12 3v12m-5-5 5 5 5-5',
    },
    withdrawal: {
        line: 'M3 15v3q0 2.5 2.5 2.5h13Q21 20.5 21 18v-3M12 15V3m-5 5 5-5 5 5',
    },
    today: {
        line: 'M5.5 20A3 3 0 0 1 2.5 17v-3.5a9.5 9.5 0 0 1 19 0V17a3 3 0 0 1-3 3h-13Z M6 13h1.2M12 7.5v1.2M17 13h1.2',
        shade: 'M3 16a9 9 0 0 1 18 0v1q0 3-3 3H6q-3 0-3-3Z',
        solid: 'M10.45 14.45 16.7 8.6q.7-.58.37.38L13.6 16a1.8 1.8 0 1 1-3.15-1.55Z',
    },
    date: {
        line: 'M7 2.5v4m10-4v4M7 4.5H6a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V7.5a3 3 0 0 0-3-3H7M3 10h18',
        shade: 'M3 10h18v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z',
        solid: 'M6.5 13h3.8v3.8H6.5zM13 13h4.5v1.8H13z',
    },
    orders: {
        line: 'M3 10V6.5Q3 4 5.5 4h13Q21 4 21 6.5V10a2 2 0 0 0 0 4v3.5q0 2.5-2.5 2.5h-13Q3 20 3 17.5V14a2 2 0 0 0 0-4Z M7.6 9h4M7.6 13h2.5M15.5 7.5v1m0 3v1m0 3v1',
        shade: 'M15.5 4H19q2 0 2 2v4a2 2 0 0 0 0 4v4q0 2-2 2h-3.5Z',
    },
    clients: {
        line: 'M13.5 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2.5 18.5c0-2.5 3.5-4 7-4s7 1.5 7 4Q16.5 20 15 20H4q-1.5 0-1.5-1.5ZM16.7 4.6a3.6 3.6 0 0 1 0 6.8M18 14.5q3.5 1.2 3.5 4.5',
        shade: 'M2.5 19q0-4.5 7-4.5t7 4.5l-1 1h-12Z',
    },
    cars: {
        line: 'M4.5 10 6 6.3Q6.6 4.5 9 4.5h6q2.4 0 3 1.8l1.5 3.7M4.5 10Q2.7 11 2.7 13.5V17q0 1.5 1.5 1.5h15.6q1.5 0 1.5-1.5v-3.5q0-2.5-1.8-3.5Q12 11 4.5 10ZM4.5 10 2.6 8.7m16.9 1.3 1.9-1.3M6 14l2 .5m10-.5-2 .5',
        shade: 'M4.5 10 6 6Q7 4.5 9 4.5h6q2 0 3 1.5l1.5 4q-7.5 1-15 0Z',
        solid: 'M3 18h4v1.7q0 1-1 1H4q-1 0-1-1Zm14 0h4v1.7q0 1-1 1h-2q-1 0-1-1Z',
    },
    money: {
        line: 'M18 8V5q0-2-2.2-1.6L5 5.5Q3 6 3 8v9q0 3 3 3h12q3 0 3-3v-6q0-3-3-3H7 M21 12h-4.5a2 2 0 0 0 0 4H21',
        shade: 'M3 8h15q3 0 3 3v1h-4.5a2 2 0 0 0 0 4H21v1q0 3-3 3H6q-3 0-3-3Z',
    },
    estimate: {
        line: 'M7.5 2.8h9q3 0 3 3v12.4q0 3-3 3h-9q-3 0-3-3V5.8q0-3 3-3ZM8.5 7h7M4.5 10.5h15M15.8 14v3.6',
        shade: 'M4.5 10.5h15V18q0 3-3 3h-9q-3 0-3-3Z',
        solid: 'M7.5 13h2v2h-2zM11 13h2v2h-2zM7.5 16.6h2v2h-2zM11 16.6h2v2h-2z',
    },
    stock: {
        line: 'M3 8 5.7 4.3Q6.2 3.5 7.5 3.5h9q1.3 0 1.8.8L21 8v9.5q0 3-3 3H6q-3 0-3-3ZM3 8h18M12 4v4M9 12v1q0 1 1 1h4q1 0 1-1v-1',
        shade: 'M3 8 6 3.5h12L21 8Z',
    },
    settings: {
        line: 'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
        shade: 'M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    },
    shop: {
        line: 'M3 19.5v-12L12 3l9 4.5v12M2 20h20M7 20V10h10v10M7 13.6h10M7 17h10',
        shade: 'M7 10h10v10H7Z',
    },
    search: {line:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l4.7 4.7',shade:'M5 14a7 7 0 0 0 12-6q-3 6-12 6Z'},
    moon: {line:'M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z',shade:'M20.8 14.2A9 9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z',solid:'M17.5 3q.5 3.5 3.5 4-3 .5-3.5 4Q17 7.5 14 7q3-.5 3.5-4Z'},
    sun: {line:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM12 2.5v2m0 15v2M2.5 12h2m15 0h2M5.3 5.3l1.4 1.4m10.6 10.6 1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',shade:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0Z'},
    more: {solid:'M7 12a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0Zm6.6 0a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0Zm6.6 0a1.6 1.6 0 1 1-3.2 0 1.6 1.6 0 1 1 3.2 0Z'},
    spark: {line:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2.5v5M16.5 5h5'},
    plus: {line:'M12 4.5v15M4.5 12h15'},
    close: {line:'M5.8 5.8l12.4 12.4M18.2 5.8 5.8 18.2'},
    next: {line:'M9.5 6 15 11.5q.5.5 0 1L9.5 18'},
    back: {line:'M14.5 6 9 11.5q-.5.5 0 1l5.5 5.5'},
    arrow: {line:'M3.5 12H20m-6.5-6.5L20 12l-6.5 6.5'},
    up: {line:'M5.5 18.5l13-13M8 5.5h10.5V16'},
    down: {line:'M18.5 5.5l-13 13M16 18.5H5.5V8'},
} satisfies Record<string, Drawing>

export type GlyphName = keyof typeof glyphs
export function drawing(name: GlyphName): Drawing {
    return glyphs[name]
}
