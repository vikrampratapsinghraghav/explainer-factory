# Research — Load balancer

Episode: `episodes/2026-12-18-load-balancer`. Checked 2026-12-18. The session could not open pages (host not allowed by the proxy), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened). Quoted words are fragments the search summary showed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Load balancing spreads traffic across several servers | Search result (page not opened), Cloudflare: "distributing network traffic or computational workloads across multiple servers to improve an application's performance and reliability"; "a tool or application, either hardware-based or software-based, that distributes workloads and traffic among multiple servers" (summarised in the result) | https://www.cloudflare.com/learning/performance/what-is-load-balancing/ |
| 2 | A broken server's work goes to others | Search result (page not opened), Cloudflare FAQ: "when a server stops working, a load balancer distributes its normal processes to a secondary server or group of servers" (summarised) | https://www.cloudflare.com/learning/performance/what-is-load-balancing/ |

## Hook
Headline "1 name": one site name in front of many servers (true by construction, not a statistic). Variants: (1) impossible pair "Every big website is secretly many computers sharing one name"; (2) myth "A website is not one computer"; (3) mystery "Why doesn't a big site die when one machine does?"

## Left out
- No claim about any named company's setup or server counts.
- "Usually" is used because failover depends on the setup; the source only says a balancer can pass work on.
- MDN page not confirmed by search; not cited.
