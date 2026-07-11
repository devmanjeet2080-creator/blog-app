# Step First
1: Firstl create services folder and then create api-gateway service inside that
2: create dockerfile and dockerignore file for api-gateway 
3: create docker image inside the api-gateway folder
    cd api-gateway
    docker build -t devmanjeet2080/api-gateway .
4: now create infra/k8s folder and create api-gateway-depl.yaml file inside that     
and write configurations for deployment and services inside this file 

5: setup skaffold
    First check skaffold version 
    ```
    skaffold version 
    ```
    if not present then run this command to install skaffold - 
    ```
    brew install skaffold
    ``` 
6: create skaffold.yaml file at root folder and write configuration for skaffold to build and deploy the application 

```
apiVersion: skaffold/v2beta29
kind: Config
metadata:
  name: backend
build:
  local:
    push: false
  artifacts:
    - image: devmanjeet2080/api-gateway
      context: services/api-gateway
      docker:
        dockerfile: Dockerfile
      sync:
        manual:
          - src: 'src/**/*.ts'
            dest: .
deploy:
  kubectl:
    manifests:
      - infra/k8s/*.yaml
```

7: once skaffold.yaml configuration is done then run below command to build and deploy the application - 
    ```
    skaffold dev
    ```
Note: before run this command , start Kubernetes first from desktop.    

9: setup Ingress-nginx controller
visit here : https://kubernetes.github.io/ingress-nginx/deploy/
To install ingress-nginx controller run below command -
```
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.11.1/deploy/static/provider/cloud/deploy.yaml 
```
To setup ingress , create below file inside infra/k8s folder - 
ingress-srv.yaml

10: after creating ingress-srv.yaml, setup the host in /etc/hosts file

```
sudo nano /etc/hosts

Add this line at the bottom:

127.0.0.1 blog.dev
```

and then run skaffold dev command again to run/verify the application 


