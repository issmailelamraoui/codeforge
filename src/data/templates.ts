import type { Project } from '@/types';
import { buildFilesFromPaths } from '@/lib/fileTree';
import { uid } from '@/lib/id';

export interface TemplateDef {
  key: string;
  name: string;
  description: string;
  /** Lucide icon name rendered in the New Project dialog. */
  icon: 'Globe' | 'Atom' | 'FileCode' | 'Coffee' | 'Binary';
  files: { path: string; content: string }[];
}

const WEB_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Web App</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="card">
      <h1>Hello, CodeForge 👋</h1>
      <p>Edit the files and watch the preview update live.</p>
      <button id="cta">Clicked <span id="count">0</span> times</button>
    </main>
    <script src="script.js"></script>
  </body>
</html>
`;

const WEB_CSS = `:root {
  --accent: #0a84ff;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: "Inter", system-ui, sans-serif;
  background: radial-gradient(circle at 30% 20%, #1f2937, #0b1120);
  color: #e5e7eb;
}

.card {
  text-align: center;
  padding: 2.5rem 3rem;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(8px);
}

h1 {
  margin: 0 0 0.5rem;
  font-size: 2rem;
}

p {
  margin: 0 0 1.5rem;
  color: #9ca3af;
}

button {
  font: inherit;
  cursor: pointer;
  padding: 0.7rem 1.4rem;
  border-radius: 10px;
  border: none;
  color: white;
  background: var(--accent);
  transition: transform 0.12s ease, filter 0.12s ease;
}

button:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
}
`;

const WEB_JS = `const button = document.getElementById("cta");
const count = document.getElementById("count");

let clicks = 0;
button.addEventListener("click", () => {
  clicks += 1;
  count.textContent = clicks;
  console.log("Button clicked", clicks, "times");
});
`;

const REACT_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React Playground</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="text/babel" src="app.jsx"></script>
  </body>
</html>
`;

const REACT_JSX = `const { useState } = React;

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div className="app">
      <h1>⚛️ React + JSX</h1>
      <p>Live-transpiled in the preview with Babel.</p>
      <button onClick={() => setCount((c) => c + 1)}>Count is {count}</button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<Counter />);
`;

const REACT_CSS = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  font-family: "Inter", system-ui, sans-serif;
  background: #0b1120;
  color: #e5e7eb;
}

.app {
  text-align: center;
}

button {
  font: inherit;
  margin-top: 1rem;
  padding: 0.6rem 1.3rem;
  border: none;
  border-radius: 10px;
  background: #61dafb;
  color: #0b1120;
  font-weight: 600;
  cursor: pointer;
}
`;

const PYTHON_MAIN = `def fibonacci(n: int) -> list[int]:
    seq = [0, 1]
    while len(seq) < n:
        seq.append(seq[-1] + seq[-2])
    return seq[:n]


if __name__ == "__main__":
    name = input("What's your name? ") or "world"
    print(f"Hello, {name}!")
    print("First 10 Fibonacci numbers:", fibonacci(10))
`;

const JAVA_MAIN = `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");

        int[] numbers = {5, 2, 9, 1, 7};
        bubbleSort(numbers);
        System.out.print("Sorted: ");
        for (int n : numbers) System.out.print(n + " ");
        System.out.println();
    }

    static void bubbleSort(int[] arr) {
        for (int i = 0; i < arr.length - 1; i++)
            for (int j = 0; j < arr.length - 1 - i; j++)
                if (arr[j] > arr[j + 1]) {
                    int tmp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = tmp;
                }
    }
}
`;

const CPP_MAIN = `#include <iostream>
#include <vector>
#include <algorithm>

int main() {
    std::cout << "Hello from C++!" << std::endl;

    std::vector<int> nums = {5, 2, 9, 1, 7};
    std::sort(nums.begin(), nums.end());

    std::cout << "Sorted: ";
    for (int n : nums) std::cout << n << " ";
    std::cout << std::endl;
    return 0;
}
`;

const C_MAIN = `#include <stdio.h>

int main(void) {
    printf("Hello from C!\\n");

    long long fib_a = 0, fib_b = 1;
    printf("Fibonacci: %lld %lld", fib_a, fib_b);
    for (int i = 0; i < 8; i++) {
        long long next = fib_a + fib_b;
        printf(" %lld", next);
        fib_a = fib_b;
        fib_b = next;
    }
    printf("\\n");
    return 0;
}
`;

export const TEMPLATES: TemplateDef[] = [
  {
    key: 'web',
    name: 'Web Starter',
    description: 'HTML, CSS & JavaScript with live preview.',
    icon: 'Globe',
    files: [
      { path: 'index.html', content: WEB_HTML },
      { path: 'styles.css', content: WEB_CSS },
      { path: 'script.js', content: WEB_JS },
    ],
  },
  {
    key: 'react',
    name: 'React (JSX)',
    description: 'A React counter transpiled live with Babel.',
    icon: 'Atom',
    files: [
      { path: 'index.html', content: REACT_HTML },
      { path: 'app.jsx', content: REACT_JSX },
      { path: 'styles.css', content: REACT_CSS },
    ],
  },
  {
    key: 'python',
    name: 'Python',
    description: 'Run Python 3 with stdin support.',
    icon: 'FileCode',
    files: [{ path: 'main.py', content: PYTHON_MAIN }],
  },
  {
    key: 'java',
    name: 'Java',
    description: 'Compile & run a Java program.',
    icon: 'Coffee',
    files: [{ path: 'Main.java', content: JAVA_MAIN }],
  },
  {
    key: 'cpp',
    name: 'C / C++',
    description: 'Compile & run C and C++ source.',
    icon: 'Binary',
    files: [
      { path: 'main.cpp', content: CPP_MAIN },
      { path: 'main.c', content: C_MAIN },
    ],
  },
];

export function createProjectFromTemplate(templateKey: string, name?: string): Project {
  const template = TEMPLATES.find((t) => t.key === templateKey) ?? TEMPLATES[0];
  const now = Date.now();
  return {
    id: uid('proj'),
    name: name?.trim() || template.name,
    files: buildFilesFromPaths(template.files),
    createdAt: now,
    updatedAt: now,
  };
}

export function createEmptyProject(name = 'Untitled Project'): Project {
  const now = Date.now();
  return {
    id: uid('proj'),
    name,
    files: buildFilesFromPaths([
      { path: 'index.html', content: '<!doctype html>\n<html>\n  <body>\n    <h1>New project</h1>\n  </body>\n</html>\n' },
    ]),
    createdAt: now,
    updatedAt: now,
  };
}
