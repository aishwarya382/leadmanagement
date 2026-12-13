package com.admission.lead.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "lead.scoring")
public class LeadScoringProperties {

    private int sourceQualityWeight = 20;
    private int courseInterestWeight = 15;
    private int responseSpeedWeight = 15;
    private int interactionsWeight = 20;
    private int documentsWeight = 15;
    private int recencyWeight = 15;

    private int hotThreshold = 70;
    private int warmThreshold = 40;

    public int getSourceQualityWeight() { return sourceQualityWeight; }
    public void setSourceQualityWeight(int sourceQualityWeight) { this.sourceQualityWeight = sourceQualityWeight; }
    public int getCourseInterestWeight() { return courseInterestWeight; }
    public void setCourseInterestWeight(int courseInterestWeight) { this.courseInterestWeight = courseInterestWeight; }
    public int getResponseSpeedWeight() { return responseSpeedWeight; }
    public void setResponseSpeedWeight(int responseSpeedWeight) { this.responseSpeedWeight = responseSpeedWeight; }
    public int getInteractionsWeight() { return interactionsWeight; }
    public void setInteractionsWeight(int interactionsWeight) { this.interactionsWeight = interactionsWeight; }
    public int getDocumentsWeight() { return documentsWeight; }
    public void setDocumentsWeight(int documentsWeight) { this.documentsWeight = documentsWeight; }
    public int getRecencyWeight() { return recencyWeight; }
    public void setRecencyWeight(int recencyWeight) { this.recencyWeight = recencyWeight; }
    public int getHotThreshold() { return hotThreshold; }
    public void setHotThreshold(int hotThreshold) { this.hotThreshold = hotThreshold; }
    public int getWarmThreshold() { return warmThreshold; }
    public void setWarmThreshold(int warmThreshold) { this.warmThreshold = warmThreshold; }
}
