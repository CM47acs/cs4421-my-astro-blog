import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';

export class StaticSiteStack extends cdk.Stack {
constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
super(scope, id, props);
const siteBucket = new s3.Bucket(this, 'SiteBucket', {
removalPolicy: cdk.RemovalPolicy.DESTROY,
autoDeleteObjects: true,
});
const rewriteFunction = new cloudfront.Function(this, 'RewritePagePaths', {
 runtime: cloudfront.FunctionRuntime.JS_2_0,
    code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri !== '/' && uri.endsWith('/')) {
    request.uri += 'index.html';
  } else {
    var lastSegment = uri.substring(uri.lastIndexOf('/') + 1);
    if (uri !== '/' && !lastSegment.includes('.')) {
      request.uri += '/index.html';
    }
  }
  return request;
}
  `),
});
const certificate = acm.Certificate.fromCertificateArn(
  this,
  'SiteCertificate',
  'arn:aws:acm:us-east-1:438456518186:certificate/8d7d3141-9900-472a-ac60-9eb2809a8944'
);
const distribution = new cloudfront.Distribution(this, 'SiteDistribution', {
domainNames: ['walterworm.monster'],
  certificate,
  defaultBehavior: {
  origin: origins.S3BucketOrigin.withOriginAccessControl(siteBucket),
  functionAssociations: [
    {
      function: rewriteFunction,
      eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
    },
  ],
},

defaultRootObject: 'index.html',
});
new s3deploy.BucketDeployment(this, 'DeploySite', {
sources: [s3deploy.Source.asset('./../dist')],
destinationBucket: siteBucket,
distribution,
distributionPaths: ['/*'],
});
}
}
