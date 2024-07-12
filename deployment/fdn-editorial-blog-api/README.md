# fdn-blog-editorial

## Update freshly create Helm chart on the project
The new helm chart on the project will be on the [fdn-blog-editorial] directory. The whole structure will be:

| directory/filename | description | 
|--------------------|-------------|
| /templates         | template files for the helm chart |
| /templates/deployment.yaml         | modify this file for the deployment options, for environment values on the pod please refer to `environment` section on `values.yaml` file |
| /templates/istio-virtualservice.yaml | please modify comnet and domain sections in `values.yaml` file; visit [this](https://istio.io/latest/docs/reference/config/networking/virtual-service/) page to get more info about istio virtual service |
| Chart.yaml         | Helm Chart meta file |
| values.yaml        | configurable values for the helm chart |
| /templates/service.yaml | A Service enables network access to a set of Pods in Kubernetes |
| /templates/hpa.yaml | HPA(Horizontal Pod Autoscaller) is a form of increasing or decreasing automatically the number of Pods in response to the workload's CPU or memory consumption, or in response to custom metrics reported from within Kubernetes |


### Values
The values of the helm chart resides on `values.yaml`, for pipelining purpose you can set using `--set` option.
| Values | Default | Description | Mandatory |
|--------|---------|-------------|-----------|
| replicaCount | 1 | set this value for default pod replica | yes |
| image.repository | registry.gitlab.com/fdnetworks/fdn-blog-editorial | set this values to the repository project | yes |
| image.tag | | set this value to $CI_COMMIT_SHORT_SHA variable | yes |
| domain | | set this value to modify gateway will be used for deployment based on application domain name | yes |
| comnet | | set this value to `com` for production; set this value to `net` for development/staging | yes |
| env | | set this value to `prod` for production; set this value to `dev` for development/staging  | Yes |
| autoscaling.enabled | false | set this value for enabling autoscaling pod, set the value to `false` for development/staging; and for production set the value to `true` | yes |
| autoscaling.minReplicas | 1 | set this value if autoscaling pod is enabled, minimum 1 | |
| autoscaling.maxReplicas | 10 | set this value if autoscaling pod is enabled, set the value based on requirement | |
| autoscaling.targetCPUUtilizationPercentage | 80 | set this value if autoscaling pod is enabled, this will be used as a metrix to trigger autoscaling pod if CPU utilization percentage hits 80% | |


If any additional requirement to update fdn-blog-editorial, please refer to this repository:
https://gitlab.com/fdnetworks/devops/fdn-blog-editorial.git. Create a new branch then create a merge request.



