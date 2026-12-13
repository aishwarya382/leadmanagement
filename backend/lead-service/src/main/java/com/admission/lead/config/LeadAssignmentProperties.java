package com.admission.lead.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "lead.assignment")
public class LeadAssignmentProperties {

    public enum Strategy {
        ROUND_ROBIN, LEAST_WORKLOAD
    }

    private Strategy strategy = Strategy.ROUND_ROBIN;
    private long untouchedHours = 24;

    public Strategy getStrategy() { return strategy; }
    public void setStrategy(Strategy strategy) { this.strategy = strategy; }
    public long getUntouchedHours() { return untouchedHours; }
    public void setUntouchedHours(long untouchedHours) { this.untouchedHours = untouchedHours; }
}
