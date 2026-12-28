#local machine port that connects out to aws sm session
$LocalPort = 5433
$ErrorActionPreference = 'Stop' 

# runs `terraform output` in /aws which outputs terraform state (stored in s3)
$out = terraform -chdir="./aws" output -json | ConvertFrom-Json
$cluster   = $out.cluster.value
$service   = $out.service.value
$container = $out.container.value
$rdsHost   = $out.rds.value    

Write-Host "cluster: $cluster"
Write-Host "service: $service"
Write-Host "container: $container"
Write-Host "rds: $rdsHost"


# gets task description. 
$task = aws ecs list-tasks --cluster $cluster --service-name $service --query "taskArns[0]" --output text
$taskId    = $task.Split('/')[-1]

Write-Host "task: $task"
Write-Host "taskId: $taskId"

# gets running task information.
$runtimeId = aws ecs describe-tasks --cluster $cluster --tasks $task --query "tasks[0].containers[?name=='$container'].runtimeId | [0]" --output text
Write-Host "runtimeId: $runtimeId"

# starts a AWS SM session which connects to ECS task instance and port forwards to RDS
aws ssm start-session `
  --target "ecs:${cluster}_${taskId}_${runtimeId}" `
  --document-name AWS-StartPortForwardingSessionToRemoteHost `
  --parameters "host=$rdsHost,portNumber=5432,localPortNumber=$LocalPort"