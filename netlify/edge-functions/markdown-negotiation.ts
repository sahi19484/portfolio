const markdownByPath: Record<string, string> = {
  "/": `# Sahil Mungara

Full Stack Developer and Computer Engineering student in Rajkot, Gujarat, India.

## Profile

Sahil builds production-ready applications with React, TypeScript, Node.js, Django, and Python. He is open to internships, freelance work, and open-source collaborations.

## Projects

- [ResumeFit](/): ATS-friendly resume builder with secure REST APIs.
- [Zoomies & Snuggles](/): multilingual pet adoption platform.
- [MediBot](/): Django and Python medical chatbot project.

## More

- [About](/about.html)
- [Skills](/skills.html)
- [Developer resources](/developer.html)
- [Agent guide](/llms.txt)
- [Contact](mailto:sahil.mungara147@gmail.com)
`,
  "/about.html": `# About Sahil Mungara

Sahil Mungara is a full-stack developer and Computer Engineering student focused on performant, user-friendly web applications. His work spans React, TypeScript, Node.js, Django, and Python, with an emphasis on clean architecture, measurable impact, and open-source contribution.

- [Portfolio](/)
- [Resume](/resume.pdf)
- [Contact](mailto:sahil.mungara147@gmail.com)
`,
  "/skills.html": `# Skills | Sahil Mungara

Sahil works with React, TypeScript, JavaScript, HTML, CSS, Tailwind CSS, Node.js, Express.js, Django, Python, MongoDB, MySQL, PostgreSQL, Git, GitHub, Docker, AWS, GCP, and Postman.

- [Portfolio](/)
- [Developer resources](/developer.html)
`,
  "/privacy.html": `# Privacy

This is a static portfolio. It does not require accounts, collect passwords, sell personal information, or provide a public API. Contact information voluntarily sent through the site is used to respond to the sender.

For questions, email [sahil.mungara147@gmail.com](mailto:sahil.mungara147@gmail.com).
`,
  "/contact.html": `# Contact Sahil Mungara

Sahil is available to discuss internships, freelance projects, open-source collaborations, and full-stack engineering work.

- [Email Sahil](mailto:sahil.mungara147@gmail.com)
- [Resume](/resume.pdf)
- [GitHub](https://github.com/sahi19484)
- [LinkedIn](https://www.linkedin.com/in/gecr-comp230200107090/)
`,
  "/developer.html": `# Developer Resources for Sahil Mungara

Public resources:

- [AI reference](/ai-reference.txt)
- [Agent guide](/llms.txt)
- [GitHub](https://github.com/sahi19484)
- [Resume](/resume.pdf)

No public API, OpenAPI specification, webhook endpoint, sandbox, API-key generator, or first-party MCP server is currently published.
`,
};

function withVary(headers: Headers): Headers {
  const vary = new Set((headers.get("Vary") ?? "").split(",").map((value) => value.trim()).filter(Boolean));
  vary.add("Accept");
  vary.add("Accept-Encoding");
  headers.set("Vary", Array.from(vary).join(", "));
  return headers;
}

export default async (request: Request, context: { next: () => Promise<Response> }) => {
  const response = await context.next();
  const headers = withVary(new Headers(response.headers));
  const accept = request.headers.get("Accept") ?? "";
  const wantsMarkdown = /(?:^|,)\s*text\/markdown(?:\s*;|\s*,|$)/i.test(accept);
  const markdown = markdownByPath[new URL(request.url).pathname] ?? (response.status === 404
    ? "# Page not found\n\nThe requested page does not exist.\n\n- [Portfolio home](/)\n- [Agent guide](/llms.txt)\n- [Sitemap](/sitemap.xml)\n"
    : undefined);

  if (!wantsMarkdown || !markdown) {
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }

  headers.set("Content-Type", "text/markdown; charset=utf-8");
  headers.delete("Content-Length");
  return new Response(markdown, { status: response.status, statusText: response.statusText, headers });
};