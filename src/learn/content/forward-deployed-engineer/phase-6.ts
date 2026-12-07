import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase6Topics: Topic[] = [
  {
    id: "linux-administration",
    title: "Linux administration",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): the everyday Linux commands for files, processes, users and logs on a customer's server.",
    explanation: md(
      "Most servers you will touch at a customer run **Linux**. You usually reach them through a text terminal, so you need a small set of commands to look around and fix things.",
      "- **Files**: `ls`, `cd`, `cat`, `grep`, `chmod` (change who can read/write/run a file), `chown` (change the owner).\n- **Processes**: `ps aux` lists running programs, `top` shows CPU and memory use, `kill <pid>` stops one.\n- **Services**: `systemctl status|start|restart <name>` controls background services managed by systemd.\n- **Logs**: `journalctl -u <name>` and files under `/var/log` tell you why something broke.\n- **Disk and memory**: `df -h` and `free -h`.",
    ),
    analogy: "A Linux server is a building and the terminal is your set of keys: a few commands open every room.",
    examples: [
      {
        title: "Find why a service is down",
        language: "bash",
        code: `systemctl status myapp
journalctl -u myapp -n 50 --no-pager
df -h
free -h
ps aux | grep myapp`,
        explanation: "Check the service state, read its last 50 log lines, then rule out a full disk or low memory.",
      },
    ],
    howItWorks: md(
      "Everything is a file with an owner, a group and permission bits (read, write, execute). The kernel runs programs as processes, each owned by a user. `systemd` starts services at boot and restarts them if they crash. Logs are written to files or to the systemd journal.",
    ),
    whyItExists: "Servers have no screen or mouse, and the terminal is the one interface that works the same everywhere, even over a slow connection.",
    whenToUse: "Whenever you debug, deploy to or inspect a virtual machine or container at a customer site.",
    whenNotToUse: "Don't hand-edit production servers for permanent changes. Put the change in a script or infrastructure code so it can be repeated.",
    commonMistakes: [
      "Running everything as root or with `chmod 777` instead of fixing the real permission problem.",
      "Deleting files with `rm -rf` before checking the path twice.",
      "Missing that the real cause is a full disk or out-of-memory, and only reading app logs.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "On any Linux machine or container, list the 5 biggest files in your home folder using `du -ah ~ | sort -rh | head -5`." },
      { difficulty: "Medium", prompt: "Start a small program in the background, find its PID with `ps`, check its memory use with `top`, then stop it with `kill`." },
    ],
    interviewQuestions: [
      { question: "A service won't start. How do you investigate?", answer: "Run `systemctl status` for the error, read `journalctl -u <name>` for details, then check disk space, memory, file permissions and the config file." },
      { question: "What does chmod 640 mean?", answer: "The owner can read and write, the group can read, and everyone else has no access." },
    ],
    relatedTopics: ["shell-scripting", "ssh-and-remote-servers"],
    keywords: ["linux", "systemd", "permissions", "logs"],
  },
  {
    id: "shell-scripting",
    title: "Shell scripting",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): writing small bash scripts that automate repeated setup and checks safely.",
    explanation: md(
      "A **shell script** is a text file of terminal commands that run in order. You use it to automate things you would otherwise type by hand: set up a machine, back up a folder, check a service.",
      "- Start the file with `#!/usr/bin/env bash` and make it runnable with `chmod +x`.\n- Variables: `NAME=value`, used as `\"$NAME\"`.\n- Arguments: `$1`, `$2`; the exit code of the last command is `$?` (0 means success).\n- Use `if`, `for` and pipes (`|`) to combine commands.\n- Add `set -euo pipefail` near the top so the script stops on the first error instead of carrying on.",
    ),
    analogy: "A shell script is a written recipe: you do not need to remember each step, and anyone can follow it the same way.",
    examples: [
      {
        title: "Health check script",
        language: "bash",
        code: `#!/usr/bin/env bash
set -euo pipefail

url="$1"
status=$(curl -s -o /dev/null -w "%{http_code}" "$url")

if [ "$status" -ne 200 ]; then
  echo "DOWN: $url returned $status"
  exit 1
fi
echo "OK: $url"`,
        explanation: "Takes a URL as argument and exits with an error code if the site does not answer 200.",
      },
    ],
    howItWorks: md(
      "The shell reads the file line by line and runs each command as a process. Every command returns an exit code, and `if` and `&&` decide what happens next based on it. Without `set -e`, a failed command is silently ignored.",
    ),
    whyItExists: "Setup and operations tasks repeat, and typing them by hand causes mistakes. A script makes them repeatable and reviewable.",
    whenToUse: "For short glue tasks: deploy steps, backups, health checks, wrapping other command line tools.",
    whenNotToUse: "When logic grows past about 50 lines or needs real data handling, use Python or Node instead.",
    commonMistakes: [
      "Leaving variables unquoted, so a path with a space breaks the command.",
      "Not using `set -euo pipefail`, so errors are ignored and the script keeps going.",
      "Hard-coding secrets or passwords in the script file.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a script that takes a folder name and prints how many files are inside it." },
      { difficulty: "Medium", prompt: "Write a backup script that copies a folder into a new folder named with today's date (`date +%F`) and exits with an error if the source does not exist." },
    ],
    interviewQuestions: [
      { question: "What does set -euo pipefail do?", answer: "It exits on any command error (-e), errors on unset variables (-u), and makes a pipe fail if any command in it fails (pipefail)." },
      { question: "How do you know if a command succeeded?", answer: "Check its exit code in `$?`. Zero means success, any other number means failure." },
    ],
    relatedTopics: ["linux-administration", "ci-cd-fundamentals"],
    keywords: ["bash", "script", "automation", "exit code"],
  },
  {
    id: "ssh-and-remote-servers",
    title: "SSH and remote servers",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): logging in to remote machines securely with SSH keys and copying files to them.",
    explanation: md(
      "**SSH** (Secure Shell) gives you an encrypted terminal on a remote machine. Instead of a password, you normally use a **key pair**: a private key that stays on your laptop and a public key that you place on the server.",
      "- `ssh user@host` opens a session.\n- `ssh-keygen -t ed25519` creates a key pair.\n- `scp` and `rsync` copy files over SSH.\n- `~/.ssh/config` stores shortcuts so you can type `ssh customer-prod`.\n- `ssh -L 5432:db-host:5432 user@bastion` forwards a local port through a **bastion** (a gateway server) to reach a private database.",
    ),
    analogy: "SSH is a private tunnel to the server, and your key is the only key that fits that door.",
    examples: [
      {
        title: "Config shortcut and a tunnel",
        language: "bash",
        code: `ssh-keygen -t ed25519 -f ~/.ssh/customer_key
ssh-copy-id -i ~/.ssh/customer_key.pub deploy@10.0.1.20
printf "Host customer-app\\n  HostName 10.0.1.20\\n  User deploy\\n  IdentityFile ~/.ssh/customer_key\\n" >> ~/.ssh/config
ssh customer-app
scp ./app.tar.gz customer-app:/tmp/`,
        explanation: "Create a key, install the public half on the server, add a shortcut, then log in and copy a file.",
      },
    ],
    howItWorks: md(
      "On connect, the client and server agree on encryption, and the server proves its identity (your machine remembers it in `known_hosts`). Then the server checks that you hold the private key matching a public key listed in `~/.ssh/authorized_keys`. The private key never travels over the network.",
    ),
    whyItExists: "Older remote tools like telnet sent passwords in plain text. SSH encrypts everything and makes logins safer with keys.",
    whenToUse: "To administer servers, copy files, or reach private services through a bastion host.",
    whenNotToUse: "Don't use SSH as a daily deployment method for many servers. Use a pipeline or managed tooling that records what changed.",
    commonMistakes: [
      "Sharing or committing the private key. Only the `.pub` file may be shared.",
      "Leaving key file permissions open. SSH refuses keys that others can read, so use `chmod 600`.",
      "Typing yes to a changed host key warning without checking why it changed.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Generate an ed25519 key pair and print the public key with `cat ~/.ssh/<name>.pub`." },
      { difficulty: "Medium", prompt: "Add a `Host` entry in `~/.ssh/config` for a server you can reach (a VM or a cloud instance) and log in using only its alias." },
    ],
    interviewQuestions: [
      { question: "How is key-based login more secure than passwords?", answer: "The private key never leaves your machine and cannot be guessed by brute force like a short password. The server only stores the public key." },
      { question: "What is a bastion host?", answer: "A hardened server in a public subnet that is the only way in to machines in private subnets, so access is controlled and logged in one place." },
    ],
    relatedTopics: ["linux-administration", "aws-ec2"],
    keywords: ["ssh", "keys", "bastion", "scp"],
  },
  {
    id: "docker-fundamentals",
    title: "Docker fundamentals",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): what containers are and why they make an app run the same everywhere.",
    explanation: md(
      "A **container** is an app packaged with everything it needs (runtime, libraries, config) that runs isolated from other programs on the same machine. **Docker** is the most common tool to build and run containers.",
      "- **Image**: the read-only package, like a template.\n- **Container**: a running instance of an image.\n- **Dockerfile**: the text recipe that builds an image.\n- Containers share the host's kernel, so they are lighter and faster to start than virtual machines.",
    ),
    analogy: "A container is a lunchbox: the meal and cutlery are packed inside, so it works the same at any table.",
    examples: [
      {
        title: "Run a web server in one command",
        language: "bash",
        code: `docker run -d --name web -p 8080:80 nginx
docker ps
curl http://localhost:8080
docker logs web
docker stop web && docker rm web`,
        explanation: "Starts nginx in the background, maps host port 8080 to container port 80, then cleans up.",
      },
    ],
    howItWorks: md(
      "Docker uses Linux features (namespaces to hide other processes and files, cgroups to limit CPU and memory) to isolate a process. The Docker engine pulls images, creates containers from them and starts the process inside. When the main process exits, the container stops.",
    ),
    whyItExists: "\"It works on my machine\" problems come from differences in libraries and versions. Containers ship the environment with the app.",
    whenToUse: "For packaging apps you deliver to customers, running the same setup in dev, test and production, and running several services side by side.",
    whenNotToUse: "A single tiny script on one machine may not need it. Containers are also not a security boundary as strong as a separate VM.",
    commonMistakes: [
      "Storing important data inside a container, which is lost when it is removed.",
      "Running the app as root inside the container.",
      "Forgetting `-p`, then wondering why the app is unreachable from the host.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run `docker run --rm hello-world`, then list images with `docker images`." },
      { difficulty: "Medium", prompt: "Run nginx on port 8080, open it with curl, view its logs, then stop and remove it." },
    ],
    interviewQuestions: [
      { question: "What is the difference between a container and a VM?", answer: "A VM runs a full guest operating system on virtual hardware. A container is an isolated process sharing the host kernel, so it starts faster and uses less memory." },
      { question: "Image vs container?", answer: "An image is the packaged, read-only template. A container is a running instance created from it." },
    ],
    relatedTopics: ["docker-images-and-containers", "docker-compose"],
    keywords: ["docker", "container", "image", "isolation"],
  },
  {
    id: "docker-images-and-containers",
    title: "Docker images and containers",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): writing a Dockerfile, building small images and managing container lifecycle.",
    explanation: md(
      "A **Dockerfile** lists the steps to build an image. Each instruction (`FROM`, `COPY`, `RUN`) creates a **layer**. Docker caches layers, so unchanged steps are skipped on the next build.",
      "- `FROM` picks the base image.\n- `COPY` adds your files.\n- `RUN` runs a command at build time.\n- `CMD` is what runs when the container starts.\n- A `.dockerignore` file keeps junk like `node_modules` out of the build.",
      "Put things that change rarely (installing dependencies) before things that change often (your source code) so the cache stays useful.",
    ),
    analogy: "An image is a stack of transparent sheets. Each step adds a sheet, and unchanged sheets are reused.",
    examples: [
      {
        title: "Dockerfile for a Node app",
        language: "dockerfile",
        code: `FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]`,
        explanation: "Dependencies are installed before the source is copied, so code changes do not reinstall everything.",
      },
    ],
    howItWorks: md(
      "`docker build -t myapp .` runs each instruction and stores each layer. `docker run myapp` adds a thin writable layer on top of the image and starts the `CMD`. Removing the container discards that writable layer. Use `docker exec -it <name> sh` to open a shell inside a running container.",
    ),
    whyItExists: "Layers make builds fast and let images share common parts, so pulling and storing them costs less.",
    whenToUse: "Whenever you need an app deployed as a container, which is almost every modern cloud target.",
    whenNotToUse: "Do not bake secrets or environment-specific config into the image. Pass them in at run time.",
    commonMistakes: [
      "Copying all source before installing dependencies, which breaks the cache on every change.",
      "Using the `latest` tag so builds are not reproducible.",
      "Leaving secrets or `.env` files inside the image because there is no `.dockerignore`.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a Dockerfile for a tiny script that prints hello, build it, and run it." },
      { difficulty: "Medium", prompt: "Build an image for a small web app twice, changing only one source file in between, and note which layers were reused in the build output." },
    ],
    interviewQuestions: [
      { question: "How do you make a Docker image smaller?", answer: "Use a slim base image, only install what you need, use multi-stage builds so build tools are left out, and add a `.dockerignore`." },
      { question: "CMD or RUN?", answer: "`RUN` executes during the build and its result is saved in the image. `CMD` is the default command when a container starts." },
    ],
    relatedTopics: ["docker-fundamentals", "container-registries"],
    keywords: ["dockerfile", "layers", "build", "image"],
  },
  {
    id: "docker-networking",
    title: "Docker networking",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): how containers talk to each other and to the outside world through ports and networks.",
    explanation: md(
      "By default each container has its own network address. To reach it from outside you **publish a port** with `-p host:container`. To let containers talk to each other, put them on the same **user-defined network**. Docker then lets them reach each other by container name.",
      "- **bridge** (default): private network on one host.\n- **host**: container shares the host's network directly.\n- **none**: no network.\n- Inside a container, `localhost` means the container itself, not your machine.",
    ),
    analogy: "A user-defined network is an office intercom: people inside call each other by name, and only the published ports are the front door.",
    examples: [
      {
        title: "App reaches database by name",
        language: "bash",
        code: `docker network create appnet
docker run -d --name db --network appnet -e POSTGRES_PASSWORD=dev postgres:16
docker run --rm --network appnet postgres:16 \\
  psql -h db -U postgres -c "select 1"`,
        explanation: "The second container connects to the host name db, which Docker resolves on the shared network.",
      },
    ],
    howItWorks: md(
      "Docker creates a virtual switch (bridge) and gives each container a virtual network interface and IP. A built-in DNS on user-defined networks maps container names to IPs. Published ports add a rule that forwards traffic from the host port to the container.",
    ),
    whyItExists: "Isolation by default keeps containers from reaching each other by accident, while networks let you allow exactly the connections you want.",
    whenToUse: "When an app needs a database, cache or other service in a separate container.",
    whenNotToUse: "Avoid host networking unless you must, because it removes isolation and can cause port clashes.",
    commonMistakes: [
      "Using `localhost` inside a container to reach another container or the host.",
      "Publishing a database port to the whole machine when only other containers need it.",
      "Relying on container IPs, which change, instead of names.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run a container with `-p 8080:80` and reach it from your browser or curl." },
      { difficulty: "Medium", prompt: "Create a network, start a Redis container and a second container that pings it by name." },
    ],
    interviewQuestions: [
      { question: "Why can't my app container reach the database at localhost?", answer: "Inside the app container `localhost` is the container itself. Use the database's container or service name on a shared network." },
      { question: "What does -p 8080:80 do?", answer: "It forwards port 8080 on the host to port 80 inside the container." },
    ],
    relatedTopics: ["docker-compose", "security-groups"],
    keywords: ["bridge", "ports", "dns", "network"],
  },
  {
    id: "docker-volumes",
    title: "Docker volumes",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): keeping data alive after a container is removed using volumes and bind mounts.",
    explanation: md(
      "A container's own filesystem disappears when the container is removed. A **volume** is storage managed by Docker that lives outside the container, so data like a database survives restarts and upgrades.",
      "- **Named volume**: managed by Docker. Best for databases and app data.\n- **Bind mount**: maps a folder from your machine into the container. Good for live code editing in development.\n- Mount with `-v name:/path` or `-v ./folder:/path`.",
    ),
    analogy: "A volume is an external hard drive you plug into different laptops: replace the laptop, keep the files.",
    examples: [
      {
        title: "Database that survives removal",
        language: "bash",
        code: `docker volume create pgdata
docker run -d --name db -v pgdata:/var/lib/postgresql/data \\
  -e POSTGRES_PASSWORD=dev postgres:16
docker rm -f db
docker run -d --name db2 -v pgdata:/var/lib/postgresql/data \\
  -e POSTGRES_PASSWORD=dev postgres:16`,
        explanation: "The second container starts with the first one's data because both mount the same volume.",
      },
    ],
    howItWorks: md(
      "Docker stores named volumes in its own directory on the host and mounts them into the container at the path you choose. The container sees a normal folder. Removing the container leaves the volume alone until you run `docker volume rm`.",
    ),
    whyItExists: "Containers should be disposable, so state has to live somewhere that is not thrown away with them.",
    whenToUse: "For databases, uploads, and anything you cannot afford to lose between container restarts.",
    whenNotToUse: "Do not use volumes for configuration that belongs in environment variables, or as a replacement for backups.",
    commonMistakes: [
      "Running a database without a volume and losing all data on `docker rm`.",
      "Thinking a volume is a backup. It lives on the same host and disk.",
      "Bind-mounting a folder with wrong file permissions so the app cannot write to it.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a volume, write a file into it from one container, then read it from another." },
      { difficulty: "Medium", prompt: "Run Postgres with a volume, create a table, remove the container, start a new one on the same volume and confirm the table is still there." },
    ],
    interviewQuestions: [
      { question: "Volume vs bind mount?", answer: "A volume is managed by Docker and portable across hosts' setups. A bind mount maps a specific host path and is handy for development." },
      { question: "What happens to container data without a volume?", answer: "It is stored in the container's writable layer and is deleted when the container is removed." },
    ],
    relatedTopics: ["docker-compose", "aws-rds"],
    keywords: ["volume", "bind mount", "persistence"],
  },
  {
    id: "docker-compose",
    title: "Docker Compose",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): describing and starting a multi-container app with one YAML file.",
    explanation: md(
      "**Docker Compose** lets you describe several containers (app, database, cache), their networks and volumes in one `compose.yaml` file. One command starts or stops the whole stack.",
      "- `docker compose up -d` starts everything.\n- `docker compose logs -f app` follows logs.\n- `docker compose down` stops and removes it (add `-v` to delete volumes too).\n- Compose puts all services on one network, so they reach each other by service name.",
    ),
    analogy: "Compose is a seating chart for a dinner: one sheet says who sits where and who talks to whom.",
    examples: [
      {
        title: "App plus Postgres",
        language: "yaml",
        code: `services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:dev@db:5432/postgres
    depends_on:
      - db
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: dev
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:`,
        explanation: "The app finds the database at host name db, and the data is kept in a named volume.",
      },
    ],
    howItWorks: md(
      "Compose reads the file, creates a network and volumes, builds or pulls images, and starts each service as a container. `depends_on` controls start order but does not wait for the database to be ready, so apps should retry connecting.",
    ),
    whyItExists: "Typing long `docker run` commands for each service is error-prone. A file is repeatable and can be committed to git.",
    whenToUse: "Local development, demos, test environments, and small single-host deployments for a customer.",
    whenNotToUse: "For large production systems across many machines, use an orchestrator such as ECS or Kubernetes.",
    commonMistakes: [
      "Assuming `depends_on` waits until the database accepts connections.",
      "Putting real secrets in the compose file and committing it.",
      "Using `down -v` and deleting database data by accident.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a compose file that starts nginx on port 8080 and check it with curl." },
      { difficulty: "Medium", prompt: "Compose a small app with Redis, where the app reads the Redis host from an environment variable set to the service name." },
    ],
    interviewQuestions: [
      { question: "How do services in Compose find each other?", answer: "They share a default network and Docker DNS resolves each service name to its container." },
      { question: "Does depends_on guarantee the database is ready?", answer: "No. It only orders startup. Use a healthcheck with a condition, or retry in the app." },
    ],
    relatedTopics: ["docker-networking", "docker-volumes", "aws-ecs-and-ecr"],
    keywords: ["compose", "yaml", "multi-container"],
  },
  {
    id: "container-registries",
    title: "Container registries",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): storing, tagging and pulling Docker images from Docker Hub, GHCR or ECR.",
    explanation: md(
      "A **container registry** is a server that stores images so other machines can pull them. Examples: Docker Hub, GitHub Container Registry (GHCR) and AWS ECR.",
      "- An image name looks like `registry/repo:tag`, for example `123456789.dkr.ecr.eu-west-1.amazonaws.com/api:1.4.2`.\n- A **tag** is a label for a version. A **digest** (`sha256:...`) points to exact content and never changes.\n- Private registries need a login before you can push or pull.",
    ),
    analogy: "A registry is a warehouse: you ship your packaged app in, and any server with the right pass can collect it.",
    examples: [
      {
        title: "Push an image to ECR",
        language: "bash",
        code: `REGISTRY=123456789012.dkr.ecr.eu-west-1.amazonaws.com
aws ecr get-login-password --region eu-west-1 | \\
  docker login --username AWS --password-stdin $REGISTRY
docker build -t api:1.4.2 .
docker tag api:1.4.2 $REGISTRY/api:1.4.2
docker push $REGISTRY/api:1.4.2`,
        explanation: "Log in with a temporary AWS token, tag the local image with the registry name, then push it.",
      },
    ],
    howItWorks: md(
      "Pushing uploads each layer the registry does not already have, then records the tag. Pulling downloads the layers your machine is missing. Deployment systems pull by tag or digest, so a new version is just a new tag.",
    ),
    whyItExists: "Build once, then run the same image on any server. A registry is the handoff point between build and deploy.",
    whenToUse: "Every time an image is built in CI and needs to run somewhere else.",
    whenNotToUse: "Do not publish customer images to a public registry. Keep them private.",
    commonMistakes: [
      "Deploying the moving `latest` tag so nobody knows what version runs.",
      "Pushing images that contain secrets to a public repository.",
      "Never cleaning up old images, which grows storage cost.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Tag a local image with a version and list it with `docker images`." },
      { difficulty: "Medium", prompt: "Push an image to GitHub Container Registry or a private repo, then pull it on another machine or after deleting it locally." },
    ],
    interviewQuestions: [
      { question: "Why avoid the latest tag in production?", answer: "It changes over time, so you can't tell what is running or roll back reliably. Use a version tag or digest." },
      { question: "What is the difference between a tag and a digest?", answer: "A tag is a movable label. A digest is a hash of the exact image content and is immutable." },
    ],
    relatedTopics: ["docker-images-and-containers", "aws-ecs-and-ecr", "github-actions"],
    keywords: ["registry", "ECR", "GHCR", "tag"],
  },
  {
    id: "ci-cd-fundamentals",
    title: "CI/CD fundamentals",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): automatically testing and delivering every code change through a pipeline.",
    explanation: md(
      "**CI** (continuous integration) means every change is built and tested automatically when it is pushed. **CD** (continuous delivery or deployment) means a passing change is released automatically, or with one approval click.",
      "A typical pipeline runs these stages in order:\n- **Build**: compile code, build the image.\n- **Test**: unit and integration tests, lint, type checks.\n- **Publish**: push the image or package to a registry.\n- **Deploy**: roll it out to staging, then production.",
      "If any stage fails, the pipeline stops and the change does not ship.",
    ),
    analogy: "CI/CD is a factory line with quality checks: a faulty part is stopped before it reaches the customer.",
    examples: [],
    howItWorks: md(
      "A push or pull request triggers the pipeline. A runner (a temporary machine) checks out the code and runs the stages. Secrets are injected by the CI system, never stored in the repo. A failed deploy can be rolled back by redeploying the previous version.",
    ),
    whyItExists: "Manual builds and releases are slow and error-prone. Automation gives fast feedback and small, frequent, safer releases.",
    whenToUse: "On every project you hand over to a customer, so they can ship changes without you.",
    whenNotToUse: "Don't auto-deploy to production without tests and a rollback plan. Use a manual approval step until you trust the checks.",
    commonMistakes: [
      "Slow pipelines that people start skipping.",
      "Tests that sometimes fail for no reason, so failures get ignored.",
      "Different build steps in CI than locally, so results do not match.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the list of stages you would want for a small API project and what each one checks." },
      { difficulty: "Medium", prompt: "Add a script `ci.sh` that runs lint, tests and build in order and stops on the first failure, then use it locally the same way CI would." },
    ],
    interviewQuestions: [
      { question: "Continuous delivery vs continuous deployment?", answer: "Delivery keeps every change ready to release with a manual approval. Deployment releases every passing change automatically." },
      { question: "How do you handle secrets in a pipeline?", answer: "Store them in the CI system's secret store or a secrets manager and inject them at run time. Never commit them." },
    ],
    relatedTopics: ["github-actions", "cloud-deployment-strategies"],
    keywords: ["CI", "CD", "pipeline", "automation"],
  },
  {
    id: "github-actions",
    title: "GitHub Actions",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): building CI/CD pipelines as YAML workflows that run on GitHub.",
    explanation: md(
      "**GitHub Actions** runs workflows defined in `.github/workflows/*.yml` in your repo. A workflow is triggered by an **event** (push, pull request, schedule) and contains **jobs**. Each job runs **steps** on a fresh runner machine.",
      "- `uses:` runs a ready-made action (for example `actions/checkout`).\n- `run:` runs a shell command.\n- Store tokens and keys in repository **secrets** and read them as `secrets.NAME`.\n- For AWS, prefer OIDC (short-lived credentials) over long-lived access keys.",
    ),
    analogy: "A workflow is a to-do list that a robot follows every time someone pushes code.",
    examples: [
      {
        title: "Test on every pull request",
        language: "yaml",
        code: [
          "name: ci",
          "on:",
          "  pull_request:",
          "  push:",
          "    branches: [main]",
          "jobs:",
          "  test:",
          "    runs-on: ubuntu-latest",
          "    steps:",
          "      - uses: actions/checkout@v4",
          "      - uses: actions/setup-node@v4",
          "        with:",
          "          node-version: 20",
          "      - run: npm ci",
          "      - run: npm test",
        ].join("\n"),
        explanation: "Checks out the code, installs Node and dependencies, and runs the tests.",
      },
    ],
    howItWorks: md(
      "GitHub starts a runner for each job, runs the steps in order and marks the job failed if any step exits non-zero. Jobs run in parallel unless one lists `needs:` another. Caching dependencies speeds up repeat runs.",
    ),
    whyItExists: "CI that lives next to the code needs no separate server and is versioned and reviewed like the code.",
    whenToUse: "For projects hosted on GitHub: tests, builds, image pushes and deployments.",
    whenNotToUse: "If the customer uses another CI system or cannot use GitHub, use their tool with the same stages.",
    commonMistakes: [
      "Printing secrets in logs or giving them to workflows from untrusted forks.",
      "Pinning nothing, so a third-party action change breaks or compromises the build.",
      "Using long-lived cloud keys instead of OIDC.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a workflow that runs your project's tests on every push." },
      { difficulty: "Medium", prompt: "Extend it with a second job that builds a Docker image and only runs when the test job passes (`needs: test`)." },
    ],
    interviewQuestions: [
      { question: "What is a runner?", answer: "The machine that executes a job's steps. GitHub provides hosted ones, or you can run your own." },
      { question: "How do you keep a deploy workflow from running on every branch?", answer: "Limit the trigger, for example to pushes on `main` or to release tags, and protect production with an environment approval." },
    ],
    relatedTopics: ["ci-cd-fundamentals", "container-registries"],
    keywords: ["workflow", "actions", "runner", "yaml"],
  },
  {
    id: "aws-iam",
    title: "AWS IAM",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): controlling who and what can do which actions in AWS with users, roles and policies.",
    explanation: md(
      "**IAM** (Identity and Access Management) decides who can do what in an AWS account. Everything is denied unless a policy allows it.",
      "- **User**: a person or tool with long-lived credentials.\n- **Role**: an identity that is assumed temporarily. Services like EC2 or Lambda use roles to call other services.\n- **Policy**: a JSON document listing allowed or denied actions on resources.\n- **Least privilege**: give only the permissions needed for the job.",
    ),
    analogy: "IAM is the building's badge system: each badge opens only the doors its holder needs.",
    examples: [
      {
        title: "Policy allowing read-only access to one bucket",
        language: "json",
        code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:ListBucket"],
    "Resource": [
      "arn:aws:s3:::customer-reports",
      "arn:aws:s3:::customer-reports/*"
    ]
  }]
}`,
        explanation: "Allows reading and listing a single bucket and nothing else.",
      },
    ],
    howItWorks: md(
      "Each request is checked against the caller's policies. An explicit Deny always wins, otherwise an Allow is needed, otherwise the request is denied. Roles give out short-lived credentials, so no key needs to be stored on the machine.",
    ),
    whyItExists: "In a shared cloud account, a leaked or over-powerful credential can destroy data or run up costs. IAM limits the damage.",
    whenToUse: "Always. Every app, pipeline and person needs an identity with narrow permissions.",
    whenNotToUse: "Avoid using the root account or access keys for daily work. Use roles and SSO instead.",
    commonMistakes: [
      "Attaching `AdministratorAccess` or `Action: *` because it is quick.",
      "Embedding access keys in code or images instead of using a role.",
      "Not turning on MFA for the root account and human users.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Read an AWS managed policy such as `AmazonS3ReadOnlyAccess` and list the actions it allows." },
      { difficulty: "Medium", prompt: "Write a policy that lets a Lambda function put objects into only one S3 prefix, and explain which role it attaches to." },
    ],
    interviewQuestions: [
      { question: "User vs role?", answer: "A user has long-lived credentials. A role is assumed temporarily and gives short-lived credentials, which is safer for services and pipelines." },
      { question: "What does least privilege mean?", answer: "Grant only the actions and resources a task needs, and widen only when there is a clear reason." },
    ],
    relatedTopics: ["secrets-manager", "aws-lambda"],
    keywords: ["iam", "roles", "policies", "least privilege"],
  },
  {
    id: "aws-ec2",
    title: "AWS EC2",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): renting virtual servers in AWS and choosing size, storage and access.",
    explanation: md(
      "**EC2** (Elastic Compute Cloud) gives you virtual servers on demand. You pick an **AMI** (the operating system image), an **instance type** (CPU and memory size), storage (**EBS** disks) and a **security group** (firewall).",
      "- Pay per second or hour while an instance runs.\n- **User data** is a script that runs on first boot.\n- Attach an **IAM role** so the app can call AWS without keys.\n- An **Elastic IP** is a fixed public address.",
    ),
    analogy: "EC2 is renting a computer from a huge warehouse by the hour and choosing how powerful it is.",
    examples: [
      {
        title: "Launch an instance from the CLI",
        language: "bash",
        code: `aws ec2 run-instances \\
  --image-id ami-0123456789abcdef0 \\
  --instance-type t3.micro \\
  --key-name customer_key \\
  --security-group-ids sg-0123456789abcdef0 \\
  --subnet-id subnet-0123456789abcdef0 \\
  --count 1`,
        explanation: "The IDs are placeholders. Replace them with real ones from your account and region.",
      },
    ],
    howItWorks: md(
      "AWS starts a VM on a physical host in your chosen subnet. Stopping an instance keeps its disk but you stop paying for compute. Terminating deletes it. The public address changes on stop and start unless you use an Elastic IP.",
    ),
    whyItExists: "Buying and racking servers takes weeks. EC2 provides capacity in minutes and you can stop paying when you do not need it.",
    whenToUse: "When you need full control of the machine: custom software, long-running processes, or lift-and-shift of an existing server.",
    whenNotToUse: "For short event-driven code use Lambda. For plain containers, ECS often removes the need to manage servers.",
    commonMistakes: [
      "Leaving instances running after a test and paying for them.",
      "Opening SSH (port 22) to the whole internet.",
      "Keeping data only on the instance disk with no snapshots or backups.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Launch a t3.micro instance, log in over SSH, run `uname -a`, then terminate it." },
      { difficulty: "Medium", prompt: "Use user data to install nginx on first boot and confirm the page loads through the instance's public address." },
    ],
    interviewQuestions: [
      { question: "What is the difference between stopping and terminating an instance?", answer: "Stopping keeps the disk and stops compute charges. Terminating deletes the instance and, by default, its root disk." },
      { question: "How should an app on EC2 access S3?", answer: "Attach an IAM role to the instance. Do not store access keys on the machine." },
    ],
    relatedTopics: ["security-groups", "aws-vpc-and-subnets", "aws-iam"],
    keywords: ["ec2", "instance", "ami", "ebs"],
  },
  {
    id: "aws-s3",
    title: "AWS S3",
    level: "beginner",
    description: "Phase 6 (Cloud and infrastructure): storing files as objects in buckets with safe access rules.",
    explanation: md(
      "**S3** (Simple Storage Service) stores files as **objects** inside **buckets**. Each object has a key (its path-like name), data and metadata. It is very durable and scales without you managing disks.",
      "- Use it for uploads, backups, logs, static websites and data exports.\n- **Block Public Access** should stay on unless you really need a public file.\n- **Versioning** keeps old copies of objects.\n- **Lifecycle rules** move or delete old objects to save cost.\n- A **presigned URL** gives temporary access to one object.",
    ),
    analogy: "S3 is an endless filing cabinet where each folder is a bucket and every file has its own label.",
    examples: [
      {
        title: "Upload and share temporarily",
        language: "bash",
        code: `aws s3 cp report.pdf s3://customer-reports/2025/report.pdf
aws s3 ls s3://customer-reports/2025/
aws s3 presign s3://customer-reports/2025/report.pdf --expires-in 3600`,
        explanation: "Uploads a file, lists the folder, then makes a link that stops working after one hour.",
      },
    ],
    howItWorks: md(
      "You send HTTP requests to put or get an object by bucket and key. There are no real folders: a key like `2025/report.pdf` is just a name with slashes. Objects are replaced as a whole, not edited in place.",
    ),
    whyItExists: "Storing files on one server's disk is fragile and hard to share. S3 gives cheap, durable storage that many services can use.",
    whenToUse: "Files, backups, exports, static assets and data that apps or pipelines exchange.",
    whenNotToUse: "Not a database and not a fast, mounted filesystem for many small edits. Use RDS or DynamoDB for records.",
    commonMistakes: [
      "Making a bucket public by accident and leaking customer data.",
      "Giving applications full `s3:*` permissions on all buckets.",
      "Never adding lifecycle rules, so old data grows the bill.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a bucket with Block Public Access on, upload a file and download it again with the CLI." },
      { difficulty: "Medium", prompt: "Generate a presigned URL for the file, open it, then confirm it fails after expiry or when the object is removed." },
    ],
    interviewQuestions: [
      { question: "How do you share a private S3 file temporarily?", answer: "Create a presigned URL with a short expiry. It carries the signer's permissions for that one object." },
      { question: "Are S3 folders real?", answer: "No. S3 is flat. A slash in the key only looks like a folder in the console and in listings." },
    ],
    relatedTopics: ["aws-iam", "cost-optimization"],
    keywords: ["s3", "bucket", "object storage", "presigned"],
  },
  {
    id: "aws-rds",
    title: "AWS RDS",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): running managed relational databases such as PostgreSQL or MySQL on AWS.",
    explanation: md(
      "**RDS** (Relational Database Service) runs databases like PostgreSQL or MySQL for you. AWS handles installing, patching, backups and failover. You still design the schema and queries.",
      "- **Automated backups** and point-in-time restore.\n- **Multi-AZ**: a standby copy in another data center that takes over if the main one fails.\n- **Read replicas**: extra copies for read-only traffic.\n- Place it in **private subnets** and only let the app's security group connect.",
    ),
    analogy: "RDS is a database with a maintenance crew: you use it, and they handle the repairs and backups.",
    examples: [
      {
        title: "Connect from an app in the same VPC",
        language: "bash",
        code: `export PGPASSWORD="$DB_PASSWORD"
psql -h mydb.abc123.eu-west-1.rds.amazonaws.com \\
  -U appuser -d appdb -c "select now()"`,
        explanation: "Works only from inside the VPC (or through a tunnel), because the database is in a private subnet.",
      },
    ],
    howItWorks: md(
      "AWS runs the database engine on managed instances with storage attached. Writes go to the primary. With Multi-AZ, they are copied to the standby, and DNS flips to it on failure. Backups are taken from storage snapshots and logs.",
    ),
    whyItExists: "Running a reliable database yourself means patching, backup scripts and failover plans. RDS removes most of that work.",
    whenToUse: "For structured data with relationships and transactions, when you want less operations work.",
    whenNotToUse: "When you need a database engine feature RDS does not allow, or simple key-value access at huge scale where DynamoDB fits better.",
    commonMistakes: [
      "Making the database publicly accessible.",
      "Running production without Multi-AZ or tested backups.",
      "Hard-coding the password instead of using Secrets Manager.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the settings you would pick for a small production Postgres on RDS: engine, Multi-AZ, backups, subnet, access." },
      { difficulty: "Medium", prompt: "Launch a small RDS instance in a private subnet and connect to it from an EC2 instance in the same VPC." },
    ],
    interviewQuestions: [
      { question: "Multi-AZ vs read replica?", answer: "Multi-AZ is a standby for failover and high availability. A read replica serves extra read traffic and is separate from failover." },
      { question: "Why put RDS in a private subnet?", answer: "It cannot be reached directly from the internet, so only your application can connect to it." },
    ],
    relatedTopics: ["aws-vpc-and-subnets", "secrets-manager", "docker-volumes"],
    keywords: ["rds", "postgres", "multi-az", "backup"],
  },
  {
    id: "aws-vpc-and-subnets",
    title: "AWS VPC and subnets",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): your private network in AWS, split into public and private subnets.",
    explanation: md(
      "A **VPC** (Virtual Private Cloud) is your own isolated network in AWS, with an IP range such as `10.0.0.0/16`. You divide it into **subnets**, each in one availability zone (AZ, a separate data center).",
      "- **Public subnet**: has a route to an **internet gateway**, so resources with public IPs can be reached from the internet. Put load balancers here.\n- **Private subnet**: no direct internet route. Put apps and databases here.\n- A **NAT gateway** lets private resources make outbound calls (for updates, APIs) without being reachable from outside.\n- **Route tables** decide where traffic goes.",
    ),
    analogy: "A VPC is a gated office park: the lobby faces the street, while the server room is inside with no street door.",
    examples: [
      {
        title: "Typical layout",
        language: "text",
        code: `VPC 10.0.0.0/16
  public-a   10.0.1.0/24  -> internet gateway   (load balancer)
  public-b   10.0.2.0/24  -> internet gateway   (load balancer)
  private-a  10.0.11.0/24 -> NAT gateway        (app)
  private-b  10.0.12.0/24 -> NAT gateway        (app)
  data-a     10.0.21.0/24 -> no outbound route  (database)`,
        explanation: "Two AZs for resilience, with traffic entering only through the public tier.",
      },
    ],
    howItWorks: md(
      "A subnet is public only because its route table sends `0.0.0.0/0` to an internet gateway. Private subnets send it to a NAT gateway or nowhere. Traffic inside the VPC is routed locally, and security groups then filter it.",
    ),
    whyItExists: "Putting everything on the open internet is unsafe. A VPC lets you expose only what must be public.",
    whenToUse: "For every AWS deployment. Design the subnets before launching servers or databases.",
    whenNotToUse: "Don't build a complex network for a prototype. The default VPC is fine for a throwaway test, not for production.",
    commonMistakes: [
      "Putting databases in public subnets.",
      "Using only one AZ, so one outage takes everything down.",
      "Choosing IP ranges that overlap with the customer's network, which blocks connecting them later.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Draw a VPC with two public and two private subnets across two AZs and mark where the load balancer, app and database go." },
      { difficulty: "Medium", prompt: "Write the route tables for the public and private subnets in a table: destination, target." },
    ],
    interviewQuestions: [
      { question: "What makes a subnet public?", answer: "Its route table has a route to an internet gateway. It is about the route, not the name." },
      { question: "Why do private subnets need a NAT gateway?", answer: "So resources there can make outbound requests, like downloading updates, without accepting inbound connections from the internet." },
    ],
    relatedTopics: ["security-groups", "aws-ec2", "aws-rds"],
    keywords: ["vpc", "subnet", "nat", "routing"],
  },
  {
    id: "security-groups",
    title: "Security groups",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): the AWS firewall rules that control traffic to and from your resources.",
    explanation: md(
      "A **security group** is a virtual firewall attached to a resource such as an EC2 instance, a load balancer or a database. It lists which traffic is allowed in (**inbound**) and out (**outbound**).",
      "- Rules **allow** only. There are no deny rules, and anything not allowed is blocked.\n- Security groups are **stateful**: if a request is allowed in, the reply is allowed out automatically.\n- A rule's source can be another security group, for example \"only the app's group may reach the database on 5432\".",
    ),
    analogy: "A security group is the guest list at a door: only listed visitors on the listed floors get in.",
    examples: [
      {
        title: "Allow the app to reach the database",
        language: "bash",
        code: `aws ec2 authorize-security-group-ingress \\
  --group-id sg-0db0000000000000 \\
  --protocol tcp \\
  --port 5432 \\
  --source-group sg-0app000000000000`,
        explanation: "Only resources in the app's security group can connect to PostgreSQL. The IDs are placeholders.",
      },
    ],
    howItWorks: md(
      "AWS checks each connection against the group's rules at the network interface. If one rule matches, traffic passes. A resource can have several groups, and their rules add up.",
    ),
    whyItExists: "Even inside your own network, each service should only be reachable by the ones that need it.",
    whenToUse: "On every resource. Open the minimum ports, from the narrowest source.",
    whenNotToUse: "A security group alone does not replace app authentication or encryption. Use them together.",
    commonMistakes: [
      "Opening SSH or database ports to `0.0.0.0/0`.",
      "Allowing all traffic inside a VPC range instead of referencing specific groups.",
      "Forgetting to remove temporary debug rules.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the inbound rules for a web server that serves HTTPS and should be managed over SSH only from your office IP." },
      { difficulty: "Medium", prompt: "Design three groups (load balancer, app, database) and write the inbound rule each one needs, referencing the previous group as source." },
    ],
    interviewQuestions: [
      { question: "What does stateful mean for a security group?", answer: "If an inbound request is allowed, the response is automatically allowed back out without a separate outbound rule." },
      { question: "Security group vs network ACL?", answer: "A security group is stateful and attached to a resource. A network ACL is stateless and applies to a whole subnet, with allow and deny rules." },
    ],
    relatedTopics: ["aws-vpc-and-subnets", "aws-ec2"],
    keywords: ["security group", "firewall", "ingress", "ports"],
  },
  {
    id: "aws-ecs-and-ecr",
    title: "AWS ECS and ECR",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): running Docker containers on AWS with ECS and storing the images in ECR.",
    explanation: md(
      "**ECR** is AWS's container registry. **ECS** (Elastic Container Service) runs containers from those images and keeps them running.",
      "- **Task definition**: the recipe for a container (image, CPU, memory, ports, environment, IAM role).\n- **Service**: keeps a chosen number of tasks running and replaces failed ones. It can sit behind a load balancer.\n- **Fargate**: AWS runs the servers for you, so you only define containers.\n- **Task role**: the IAM permissions your app uses at runtime.",
    ),
    analogy: "ECR is the stockroom of packaged apps, and ECS is the manager who keeps the right number of them running on the shop floor.",
    examples: [
      {
        title: "Roll out a new image version",
        language: "bash",
        code: `aws ecs register-task-definition --cli-input-json file://taskdef.json
aws ecs update-service \\
  --cluster prod \\
  --service api \\
  --task-definition api:12
aws ecs wait services-stable --cluster prod --services api`,
        explanation: "Registers a new task definition revision, points the service at it, and waits until the rollout finishes.",
      },
    ],
    howItWorks: md(
      "You push an image to ECR and reference it in a task definition. The service scheduler starts tasks, registers them with the load balancer and replaces them if health checks fail. During an update it starts new tasks before stopping old ones.",
    ),
    whyItExists: "Running containers across servers by hand is hard. ECS handles placement, restarts and rolling updates.",
    whenToUse: "For containerized APIs and workers on AWS when you want less to operate than Kubernetes.",
    whenNotToUse: "For tiny, event-driven jobs use Lambda. If the customer already runs Kubernetes, follow their standard.",
    commonMistakes: [
      "Mixing up the task execution role (pull the image, write logs) with the task role (what your app may do).",
      "No health check, so broken tasks keep receiving traffic.",
      "Placing tasks in public subnets with public IPs when they could be private.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write a task definition JSON for a container with an image, port 3000, 256 CPU units and 512 MB memory." },
      { difficulty: "Medium", prompt: "Deploy a simple container to ECS Fargate, reach it through a load balancer, then update the image tag and watch the rolling update." },
    ],
    interviewQuestions: [
      { question: "Task role vs task execution role?", answer: "The execution role lets ECS pull the image and send logs. The task role is what your application code uses to call AWS services." },
      { question: "What does Fargate remove?", answer: "You no longer manage or patch the servers that run your containers." },
    ],
    relatedTopics: ["container-registries", "docker-compose", "cloud-deployment-strategies"],
    keywords: ["ecs", "ecr", "fargate", "task definition"],
  },
  {
    id: "aws-lambda",
    title: "AWS Lambda",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): running small functions on events without managing servers.",
    explanation: md(
      "**Lambda** runs your function when something happens (an HTTP request, a file upload to S3, a queue message, a schedule) and you pay only while it runs. There is no server to manage.",
      "- Each run has a time limit and a memory setting (CPU scales with memory).\n- The function should be **stateless**. Keep state in S3 or a database.\n- A **cold start** is the extra delay when AWS creates a new environment for a call.\n- Permissions come from the function's IAM role.",
    ),
    analogy: "Lambda is a taxi, not a car you own: you pay per ride and never park or service it.",
    examples: [
      {
        title: "Handler for an S3 upload event",
        language: "javascript",
        code: `export const handler = async (event) => {
  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\\+/g, " "));
    console.log("New file:", bucket, key);
  }
  return { processed: event.Records.length };
};`,
        explanation: "Runs once per upload event and logs each new file. Output goes to CloudWatch Logs.",
      },
    ],
    howItWorks: md(
      "An event source calls Lambda, which starts an execution environment if none is free, runs your handler and returns the result. Environments are reused for a while, so a quick follow-up call is fast. If the function fails, some sources retry automatically.",
    ),
    whyItExists: "Many small jobs sit idle most of the time. Paying for a server around the clock for them is wasteful.",
    whenToUse: "Short event-driven tasks, glue between AWS services, webhooks and scheduled jobs.",
    whenNotToUse: "Long-running jobs, steady heavy traffic, or workloads needing special system setup. Use ECS or EC2 there.",
    commonMistakes: [
      "Writing handlers that are not safe to run twice, even though retries happen.",
      "Ignoring the timeout, so long work is cut off.",
      "Creating a new database connection on every call without reusing or pooling.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a Lambda that returns a JSON greeting and test it from the console with a sample event." },
      { difficulty: "Medium", prompt: "Trigger a Lambda from an S3 upload and have it write the file name to CloudWatch Logs." },
    ],
    interviewQuestions: [
      { question: "What is a cold start?", answer: "The delay when Lambda has to create a new environment and load your code before running the handler." },
      { question: "Why should Lambda handlers be idempotent?", answer: "Events can be delivered or retried more than once, so running twice must not cause duplicate effects." },
    ],
    relatedTopics: ["sqs-and-sns", "aws-iam", "cloudwatch"],
    keywords: ["lambda", "serverless", "event-driven", "cold start"],
  },
  {
    id: "sqs-and-sns",
    title: "SQS and SNS",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): decoupling services with queues (SQS) and publish/subscribe messaging (SNS).",
    explanation: md(
      "**SQS** is a **queue**: producers add messages and consumers take them one at a time, at their own speed. **SNS** is **publish/subscribe**: one message is pushed to every subscriber (email, Lambda, SQS queues).",
      "- A common pattern: SNS fans an event out to several SQS queues, and each service reads its own queue.\n- **Visibility timeout**: while a consumer works on a message, it is hidden from others. If not deleted in time, it appears again.\n- **Dead-letter queue (DLQ)**: where messages go after too many failed attempts.\n- Delivery is at least once, so consumers must handle duplicates.",
    ),
    analogy: "SQS is a ticket line at a counter. SNS is a loudspeaker announcement that everyone subscribed hears.",
    examples: [
      {
        title: "Send and receive a message",
        language: "bash",
        code: `Q=$(aws sqs create-queue --queue-name orders --query QueueUrl --output text)
aws sqs send-message --queue-url "$Q" --message-body '{"orderId": 42}'
aws sqs receive-message --queue-url "$Q" --wait-time-seconds 5
aws sqs delete-message --queue-url "$Q" --receipt-handle "<handle from receive>"`,
        explanation: "The consumer must delete the message after handling it, otherwise it reappears.",
      },
    ],
    howItWorks: md(
      "SQS stores messages durably until a consumer deletes them. Consumers poll for messages. SNS holds topics and pushes each published message to all subscriptions. A DLQ catches messages that keep failing so they do not block the queue.",
    ),
    whyItExists: "If service A calls service B directly, B being slow or down breaks A. A queue absorbs spikes and lets each side work at its own pace.",
    whenToUse: "Background jobs, spike smoothing, retries, and sending one event to many services.",
    whenNotToUse: "When the caller needs an immediate answer, use a direct API call.",
    commonMistakes: [
      "Not deleting messages after processing, causing endless reprocessing.",
      "Having no DLQ, so one bad message loops forever.",
      "Assuming messages arrive once and in order. Standard queues do not guarantee that.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a queue, send three messages and read one back with the CLI." },
      { difficulty: "Medium", prompt: "Add a dead-letter queue with a max receive count of 3 and show a message landing in it when the consumer keeps failing." },
    ],
    interviewQuestions: [
      { question: "SQS vs SNS?", answer: "SQS holds messages for consumers to pull, one consumer per message. SNS pushes each message to all subscribers." },
      { question: "What is a dead-letter queue for?", answer: "It stores messages that failed repeatedly so you can inspect them without blocking healthy traffic." },
    ],
    relatedTopics: ["aws-lambda", "cloudwatch"],
    keywords: ["sqs", "sns", "queue", "pub/sub", "dlq"],
  },
  {
    id: "cloudwatch",
    title: "CloudWatch",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): collecting logs and metrics in AWS and alerting when something goes wrong.",
    explanation: md(
      "**CloudWatch** is AWS's built-in monitoring service.",
      "- **Logs**: text output from apps and services, grouped into log groups.\n- **Metrics**: numbers over time such as CPU use, request count or queue depth. You can publish custom ones.\n- **Alarms**: watch a metric and notify (through SNS) when it crosses a threshold.\n- **Dashboards**: charts of the metrics you care about.\n- **Logs Insights**: a query language to search logs.",
    ),
    analogy: "CloudWatch is the dashboard and warning lights of a car, plus the black box recording what happened.",
    examples: [
      {
        title: "Alarm on high CPU",
        language: "bash",
        code: `aws cloudwatch put-metric-alarm \\
  --alarm-name api-high-cpu \\
  --namespace AWS/ECS --metric-name CPUUtilization \\
  --dimensions Name=ClusterName,Value=prod Name=ServiceName,Value=api \\
  --statistic Average --period 300 --evaluation-periods 2 \\
  --threshold 80 --comparison-operator GreaterThanThreshold \\
  --alarm-actions arn:aws:sns:eu-west-1:123456789012:oncall`,
        explanation: "Notifies the on-call topic when average CPU stays above 80 percent for two 5-minute periods.",
      },
    ],
    howItWorks: md(
      "AWS services send metrics automatically, and apps send logs through an agent or the runtime (Lambda and ECS do this out of the box). Alarms check metrics on a schedule and change state to OK, ALARM or INSUFFICIENT_DATA, then trigger their actions.",
    ),
    whyItExists: "You cannot fix what you cannot see. Central logs and alerts mean you learn about a problem before the customer does.",
    whenToUse: "On every AWS deployment: logs for debugging and alarms on errors, latency and saturation.",
    whenNotToUse: "If the customer has its own monitoring stack (Datadog, Grafana), forward data there instead of duplicating it.",
    commonMistakes: [
      "Alarms with no one assigned to respond, or so noisy people ignore them.",
      "Never setting log retention, so logs cost money forever.",
      "Logging secrets or personal data.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Find the log group of a Lambda function and read its latest log lines." },
      { difficulty: "Medium", prompt: "Create an alarm on a Lambda's Errors metric that emails you through an SNS topic, then trigger an error to test it." },
    ],
    interviewQuestions: [
      { question: "Logs vs metrics?", answer: "Logs are detailed text events useful for debugging. Metrics are numbers over time, cheap to chart and alert on." },
      { question: "What should you alert on?", answer: "Symptoms users feel, such as error rate and latency, and resource saturation. Avoid alerts nobody needs to act on." },
    ],
    relatedTopics: ["infrastructure-monitoring", "aws-lambda"],
    keywords: ["cloudwatch", "logs", "metrics", "alarms"],
  },
  {
    id: "secrets-manager",
    title: "Secrets Manager",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): storing passwords and API keys safely in AWS and reading them at runtime.",
    explanation: md(
      "**AWS Secrets Manager** stores sensitive values (database passwords, API keys) encrypted, controls access with IAM, and can **rotate** them automatically. Your code reads the secret at runtime instead of having it in the source or the image.",
      "- Secrets are encrypted at rest with KMS keys.\n- Access is logged in CloudTrail.\n- Only the roles you allow can read a given secret.\n- AWS Systems Manager Parameter Store is a cheaper option for simple values.",
    ),
    analogy: "It is a bank safe-deposit box: the key is only handed to staff who show a valid badge, and each opening is logged.",
    examples: [
      {
        title: "Read a database secret in Node",
        language: "javascript",
        code: `import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from "@aws-sdk/client-secrets-manager";

const client = new SecretsManagerClient({});
const out = await client.send(
  new GetSecretValueCommand({ SecretId: "prod/api/db" })
);
const { username, password } = JSON.parse(out.SecretString);`,
        explanation: "The app's IAM role needs secretsmanager:GetSecretValue on this secret only. Cache the value rather than fetching per request.",
      },
    ],
    howItWorks: md(
      "The app asks Secrets Manager for a secret by name. AWS checks the caller's IAM permissions, decrypts the value and returns it over TLS. Rotation runs a Lambda that changes the password in both the database and the secret.",
    ),
    whyItExists: "Secrets in code, images or env files get leaked through git history, logs and screenshots. A central store with access control and audit limits that.",
    whenToUse: "For any credential an application needs in AWS, especially database passwords that should rotate.",
    whenNotToUse: "Not for non-secret config (use Parameter Store or plain env vars) and not as a place to put large files.",
    commonMistakes: [
      "Committing a secret to git and assuming deleting it fixes it. Rotate it instead.",
      "Granting access to all secrets with a wildcard.",
      "Calling the API on every request, adding cost and latency.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Create a secret with the CLI and read it back with `aws secretsmanager get-secret-value`." },
      { difficulty: "Medium", prompt: "Write an IAM policy that lets one role read only the secret named `prod/api/db`, and load it in a small script with caching." },
    ],
    interviewQuestions: [
      { question: "Why not store secrets in environment variables baked into the image?", answer: "Anyone with the image or its history can read them, and rotating means rebuilding. A secrets store keeps them out of the image and allows rotation." },
      { question: "What do you do if a key was committed to git?", answer: "Treat it as compromised: rotate it immediately, then clean up the history if needed." },
    ],
    relatedTopics: ["aws-iam", "aws-rds"],
    keywords: ["secrets", "rotation", "kms", "credentials"],
  },
  {
    id: "terraform",
    title: "Terraform",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): defining cloud resources as code so they can be reviewed and recreated.",
    explanation: md(
      "**Terraform** lets you describe infrastructure (buckets, networks, databases) in files, and it creates or changes the real resources to match. This is **infrastructure as code**.",
      "- `terraform init` downloads the provider plugins.\n- `terraform plan` shows what will change without doing it.\n- `terraform apply` makes the changes.\n- **State** is a file recording what Terraform created. Keep it in a shared remote backend (such as S3 with locking), not on one laptop.\n- **Variables** and **modules** make configurations reusable across environments.",
    ),
    analogy: "Terraform is a blueprint plus a builder: change the blueprint and the builder adjusts the building to match.",
    examples: [
      {
        title: "A private S3 bucket",
        language: "hcl",
        code: `provider "aws" {
  region = "eu-west-1"
}

resource "aws_s3_bucket" "reports" {
  bucket = "customer-reports-example"
}

resource "aws_s3_bucket_public_access_block" "reports" {
  bucket                  = aws_s3_bucket.reports.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}`,
        explanation: "Run plan to preview, then apply. Bucket names must be globally unique, so change this one.",
      },
    ],
    howItWorks: md(
      "Terraform reads your files and the state, asks the provider API what exists, and works out the difference. It builds a dependency graph so resources are created in the right order. Apply updates the state afterwards.",
    ),
    whyItExists: "Clicking in a console cannot be reviewed, repeated or rolled back. Code can be version controlled and reused for each customer.",
    whenToUse: "For any environment you must recreate, hand over, or keep identical across dev, staging and production.",
    whenNotToUse: "For a one-off experiment, the console or CLI is faster. Do not mix manual console edits into Terraform-managed resources.",
    commonMistakes: [
      "Committing the state file or putting secrets in it unprotected.",
      "Running apply without reading the plan, especially lines that destroy resources.",
      "Editing resources by hand so they drift from the code.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the bucket example, run `terraform init` and `terraform plan`, and read what it says it will create." },
      { difficulty: "Medium", prompt: "Add a variable for the environment name used in the bucket name, then apply and destroy it for two different values." },
    ],
    interviewQuestions: [
      { question: "What is Terraform state and why does it matter?", answer: "It maps your code to real resources. Without it Terraform cannot tell what already exists. Store it remotely with locking so teams don't overwrite each other." },
      { question: "What does terraform plan do?", answer: "It compares your code and state with reality and shows the changes it would make, without changing anything." },
    ],
    relatedTopics: ["cloud-deployment-strategies", "aws-s3"],
    keywords: ["terraform", "iac", "plan", "state"],
  },
  {
    id: "cloud-deployment-strategies",
    title: "Cloud deployment strategies",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): rolling, blue-green and canary releases and how to roll back safely.",
    explanation: md(
      "A **deployment strategy** is how you replace the running version with a new one while limiting risk and downtime.",
      "- **Rolling**: replace instances a few at a time. Simple, and the default on ECS.\n- **Blue-green**: run the new version (green) beside the old one (blue), then switch traffic. Rollback is switching back.\n- **Canary**: send a small share of traffic (for example 5 percent) to the new version first, and widen it if metrics look good.\n- **Feature flags** let you ship code turned off and enable it later without a new deploy.",
      "Whatever you choose, have health checks and a tested rollback.",
    ),
    analogy: "Rolling is swapping bulbs one at a time, blue-green is a spare lamp you switch over to, and canary is testing the new bulb in one room first.",
    examples: [],
    howItWorks: md(
      "A load balancer sends traffic only to instances that pass health checks. Strategies differ in how new instances join and how traffic shifts. Database changes must work with both the old and new code during the switch, so use backward-compatible steps.",
    ),
    whyItExists: "Releasing everything at once means a bug hits every user, and a failed release means downtime.",
    whenToUse: "Rolling for most services. Blue-green or canary for risky or high-traffic changes.",
    whenNotToUse: "Blue-green doubles capacity during the release, so skip it when cost matters and risk is low.",
    commonMistakes: [
      "Releasing a database change that breaks the old version still running.",
      "No automatic health check, so a broken release keeps receiving traffic.",
      "Never practicing a rollback until an incident.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the rollback steps for a rolling deployment of an ECS service, from detecting the problem to confirming it is fixed." },
      { difficulty: "Medium", prompt: "Plan a canary release for an API: percentages, the metrics you will watch, and the thresholds that trigger rollback." },
    ],
    interviewQuestions: [
      { question: "Blue-green vs canary?", answer: "Blue-green switches all traffic at once between two full environments. Canary moves traffic gradually, so problems affect fewer users." },
      { question: "How do you deploy a database column rename safely?", answer: "In steps: add the new column, write to both, migrate the data, switch reads, then remove the old column in a later release." },
    ],
    relatedTopics: ["ci-cd-fundamentals", "aws-ecs-and-ecr"],
    keywords: ["blue-green", "canary", "rolling", "rollback"],
  },
  {
    id: "infrastructure-monitoring",
    title: "Infrastructure monitoring",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): knowing the health of servers and services with the right metrics, alerts and runbooks.",
    explanation: md(
      "Monitoring means collecting signals so you know when a system is unhealthy and why. Watch both the machines and what users feel.",
      "- **Golden signals**: latency, traffic, errors and saturation (how full a resource is).\n- **Infrastructure metrics**: CPU, memory, disk, network, queue depth, database connections.\n- **Health checks**: a simple endpoint, such as `/health`, that a load balancer calls.\n- **Alerts** should point to a user-visible problem and link to a **runbook** (written steps to fix it).\n- **SLO**: a target such as \"99.9 percent of requests succeed\" that tells you when to act.",
    ),
    analogy: "It is a hospital monitor: a few vital signs tell you quickly if the patient is fine, and a protocol says what to do if not.",
    examples: [
      {
        title: "A health endpoint",
        language: "javascript",
        code: `import http from "node:http";

const server = http.createServer(async (req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok", uptime: process.uptime() }));
    return;
  }
  res.writeHead(404).end();
});
server.listen(3000);`,
        explanation: "Load balancers and monitors call this to decide if the instance should receive traffic.",
      },
    ],
    howItWorks: md(
      "Agents and cloud services emit metrics and logs to a store. Rules evaluate them and notify people through chat, email or paging tools. Dashboards help you compare a problem against normal behavior.",
    ),
    whyItExists: "Without monitoring, outages are reported by customers, and diagnosing them is guesswork.",
    whenToUse: "From the first production deploy, and as part of the handover to the customer's team.",
    whenNotToUse: "Don't alert on every metric. Alerts that need no action train people to ignore the ones that matter.",
    commonMistakes: [
      "Alerting on causes (high CPU) rather than symptoms (slow or failing requests).",
      "Health checks that only say the process is up, not that it can reach its database.",
      "Handing over a system without a runbook or dashboard.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the four golden signals for an API you know and one metric for each." },
      { difficulty: "Medium", prompt: "Write a short runbook for the alert \"API error rate above 5 percent\": what to check first, second and who to call." },
    ],
    interviewQuestions: [
      { question: "What are the golden signals?", answer: "Latency, traffic, errors and saturation. Together they describe the health of most services." },
      { question: "What makes a good alert?", answer: "It signals a real user-facing problem, needs a human to act, and links to steps for fixing it." },
    ],
    relatedTopics: ["cloudwatch", "cost-optimization"],
    keywords: ["monitoring", "golden signals", "slo", "runbook"],
  },
  {
    id: "cost-optimization",
    title: "Cost optimization",
    level: "intermediate",
    description: "Phase 6 (Cloud and infrastructure): finding and reducing waste in cloud bills without hurting reliability.",
    explanation: md(
      "Cloud costs grow quietly, and customers notice the bill. Cost work means seeing where money goes and removing waste.",
      "- **Tag** resources by project and environment, so you can see who spends what (Cost Explorer, budgets).\n- **Right-size**: use smaller instances when usage is low.\n- **Turn off** dev and test resources at night and delete unused ones (old disks, snapshots, idle load balancers).\n- **Commitments**: Savings Plans or Reserved Instances for steady workloads. Spot instances for work that can be interrupted.\n- **Storage**: lifecycle rules to move old S3 data to cheaper classes.\n- Watch **data transfer** and NAT gateway charges.",
    ),
    analogy: "It is like checking your electricity bill: turn off lights in empty rooms before buying a bigger power plan.",
    examples: [
      {
        title: "Find last month's spend by service",
        language: "bash",
        code: `aws ce get-cost-and-usage \\
  --time-period Start=2025-01-01,End=2025-02-01 \\
  --granularity MONTHLY \\
  --metrics UnblendedCost \\
  --group-by Type=DIMENSION,Key=SERVICE`,
        explanation: "Lists cost per AWS service, so you know where to look first. Adjust the dates.",
      },
    ],
    howItWorks: md(
      "AWS bills for compute time, storage, requests and data moved. You measure usage with Cost Explorer and tags, set budgets with alerts, then change the biggest items first. Review regularly, because usage changes.",
    ),
    whyItExists: "Pay-as-you-go makes it easy to start but also easy to forget what is still running.",
    whenToUse: "From day one with tags and budgets, and as a regular review after launch.",
    whenNotToUse: "Don't cut cost by removing backups, redundancy or monitoring. Savings that cause outages are not savings.",
    commonMistakes: [
      "Not setting a budget alert and finding out from the invoice.",
      "Buying long commitments before you know the steady usage.",
      "Forgetting NAT gateways, idle databases and unattached disks.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List five kinds of resources in an AWS account that can keep costing money when nobody uses them." },
      { difficulty: "Medium", prompt: "Set up a budget with an email alert at 80 percent and apply a `project` tag to your resources, then filter Cost Explorer by that tag." },
    ],
    interviewQuestions: [
      { question: "How would you cut an unexpectedly high AWS bill?", answer: "Find the top cost items in Cost Explorer, check for idle or oversized resources and data transfer, fix the largest first, and add budgets and tags to prevent repeats." },
      { question: "When are Spot instances a good idea?", answer: "For fault-tolerant or batch work that can be interrupted, because they are much cheaper than on-demand but can be reclaimed." },
    ],
    relatedTopics: ["aws-ec2", "aws-s3", "infrastructure-monitoring"],
    keywords: ["cost", "billing", "right-sizing", "savings plans"],
  },
];
